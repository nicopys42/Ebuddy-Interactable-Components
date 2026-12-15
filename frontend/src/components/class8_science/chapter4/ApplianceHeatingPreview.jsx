import React, { useState } from 'react';
import './ApplianceHeatingPreview.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

// A simplified cutaway: the coloured marks represent heat, not measured temperatures.
export default function ApplianceHeatingPreview() {
  const [currentOn, setCurrentOn] = useState(false);

  useObservation('kettle', currentOn,
    'Trace the heat from the element into the water.',
    'The electric element heats the water around it.');
  return (
    <section className="appliance-heat" aria-labelledby="appliance-heat-title">
      <div className="appliance-heat-heading">
        <p className="appliance-heat-kicker">ELECTRICITY IN DAILY LIFE</p>
        <h2 id="appliance-heat-title">How does a kettle heat water?</h2>
        <p>Look inside and switch the kettle on to follow the heat.</p>
      </div>

      <svg className="appliance-heat-scene" viewBox="0 0 640 360" role="img"
        aria-label={`A cutaway shows water and a heating element at the bottom of a kettle. ${currentOn ? 'The heating element is on.' : 'The heating element is off.'}`}>
        <title>An electric kettle and its heating element</title>

        {/* Side profile, with a handle and spout, keeps the appliance recognizable. */}
        <path className="appliance-heat-handle" d="M 411 104 C 493 103 501 221 421 231" />
        <path className="appliance-heat-spout" d="M 233 130 L 184 130 L 202 159 L 230 166" />
        <path className="appliance-heat-body" d="M 237 89 Q 229 93 228 111 L 221 235 Q 221 275 264 283 H 389 Q 428 277 428 235 L 420 110 Q 419 93 409 89 Z" />

          <g>
            {/* Water sits above a hidden heating element at the bottom. */}
            <path className="appliance-heat-water" d="M 231 156 H 417 L 421 233 Q 421 264 388 270 H 264 Q 229 265 228 233 Z" />
            <path className="appliance-heat-waterline" d="M 231 156 Q 267 151 303 156 T 375 156 T 417 156" />
            <path className={`appliance-heat-element ${currentOn ? 'is-on' : ''}`}
              d="M 260 254 q 9 -11 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0" />
            {currentOn && (
              <g className="appliance-heat-flow" aria-hidden="true">
                <path d="M 279 231 c -8 -11 8 -14 0 -26" />
                <path d="M 322 231 c -8 -11 8 -14 0 -26" />
                <path d="M 365 231 c -8 -11 8 -14 0 -26" />
              </g>
            )}
            <path className="appliance-heat-leader" d="M 374 253 H 452" />
            <text className="appliance-heat-label" x="459" y="249">Heating</text>
            <text className="appliance-heat-label" x="459" y="267">element</text>
            <text className="appliance-heat-label" x="324" y="185" textAnchor="middle">Water</text>
          </g>

        <path className="appliance-heat-lid" d="M 235 89 Q 235 74 252 74 H 392 Q 410 74 412 89 Z" />
        <path className="appliance-heat-lid-handle" d="M 299 74 Q 300 61 324 61 Q 347 61 349 74" />
        <path className="appliance-heat-base" d="M 247 283 H 403 L 418 295 Q 421 302 411 304 H 241 Q 231 302 235 295 Z" />
        <path className="appliance-heat-cord" d="M 416 298 C 472 298 472 321 524 321" />
        <text className="appliance-heat-small-label" x="324" y="333" textAnchor="middle">Electric kettle</text>
      </svg>

      <div className="appliance-heat-controls">
        <button type="button" className="appliance-heat-primary" aria-pressed={currentOn} onClick={() => setCurrentOn((on) => !on)}>
          {currentOn ? 'Switch kettle off' : 'Switch kettle on'}
        </button>
      </div>
      <p className="appliance-heat-observation" aria-live="polite">
        <strong>{currentOn ? 'Current on.' : 'Current off.'}</strong>{' '}
        {currentOn ? 'The element heats up and transfers heat to the water.' : 'The element is not receiving current.'}
      </p>
    </section>
  );
}
