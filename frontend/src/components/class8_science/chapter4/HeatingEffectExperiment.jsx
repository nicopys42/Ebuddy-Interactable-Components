import React, { useEffect, useState } from 'react';
import './HeatingEffectExperiment.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

// A qualitative illustration, not a calculation of temperature.
export default function HeatingEffectExperiment() {
  const [currentOn, setCurrentOn] = useState(false);
  const [warmth, setWarmth] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWarmth((previous) => {
        const next = currentOn ? Math.min(1, previous + 0.025) : Math.max(0, previous - 0.025);
        if ((currentOn && next === 1) || (!currentOn && next === 0)) {
          window.clearInterval(timer);
        }
        return next;
      });
    }, 80);

    return () => window.clearInterval(timer);
  }, [currentOn]);

  useObservation('wire', warmth > .95,
    'Let the wire warm. What changes when you open the switch?',
    'A current can heat a nichrome wire.');
  const status = currentOn ? (warmth >= 0.95 ? 'Warm' : 'Warming') : (warmth === 0 ? 'Cool' : 'Cooling');
  const wireColor = `rgb(${Math.round(101 + warmth * 69)}, ${Math.round(115 + warmth * 10)}, ${Math.round(111 - warmth * 29)})`;
  const wirePath = 'M180 130 C190 118 200 142 210 130 S230 118 240 130 S260 142 270 130 S290 118 300 130 S320 142 330 130 S350 118 360 130 S380 142 390 130 S410 118 420 130 S440 142 450 130 H460';

  return (
    <section className="heating-effect" aria-labelledby="heating-effect-title">
      <div className="heating-effect-heading">
        <p className="heating-effect-kicker">ACTIVITY 4.5</p>
        <h2 id="heating-effect-title">Can electricity warm a wire?</h2>
        <p>Close the switch and watch the nichrome wire.</p>
      </div>

      <svg className="heating-effect-scene" viewBox="0 0 640 370" role="img"
        aria-label={`A cell, switch and nichrome wire form a circuit. The switch is ${currentOn ? 'closed' : 'open'}. The wire is ${status.toLowerCase()}.`}>
        <title>Heating effect of an electric current</title>
        <rect className="heat-board" x="155" y="106" width="330" height="50" rx="6" />
        {/* One circuit: cell, nichrome wire and switch in series. */}
        <path className="heat-lead" d="M 100 260 V 130 H 180 M 460 130 H 550 V 265 M 550 310 V 335 H 100 V 325" />
        <circle className="heat-nail" cx="180" cy="130" r="7" />
        <circle className="heat-nail" cx="460" cy="130" r="7" />
        <path className="heat-wire-halo" d={wirePath} opacity={warmth * 0.6} aria-hidden="true" />
        <path className="heat-wire" stroke={wireColor} d={wirePath} />
        <g className="heat-waves" opacity={warmth} aria-hidden="true">
          {[198, 236, 404, 442].map((x) => (
            <path key={x} d={`M ${x} 116 c -5 -5 5 -8 0 -13 c -5 -5 5 -8 0 -13`} />
          ))}
        </g>
        <text className="heat-label" x="320" y="86" textAnchor="middle">Nichrome wire</text>

        <rect className="heat-cell" x="75" y="260" width="50" height="65" rx="6" />
        <rect className="heat-cell-cap" x="92" y="254" width="16" height="7" rx="2" />
        <path className="heat-cell-detail" d="M75 280 H125" />
        <text className="heat-symbol" x="100" y="276" textAnchor="middle">+</text>
        <text className="heat-symbol" x="100" y="312" textAnchor="middle">−</text>
        <text className="heat-label" x="100" y="352" textAnchor="middle">Cell</text>

        <circle className="heat-contact" cx="550" cy="265" r="5" />
        <circle className="heat-contact" cx="550" cy="310" r="5" />
        <line className="heat-switch" x1="550" y1="310" x2={currentOn ? 550 : 525} y2={currentOn ? 265 : 272} />
        <text className="heat-label" x="558" y="343">Switch</text>

        {/* The indicator shows a relative change, not a temperature. */}
        <text className="heat-label" x="175" y="213">Cool</text>
        <rect className="heat-indicator-track" x="220" y="201" width="200" height="10" rx="5" />
        <rect className="heat-indicator-fill" x="220" y="201" width={200 * warmth} height="10" rx="5" />
        <text className="heat-label" x="432" y="213">Warm</text>
      </svg>

      <div className="heating-effect-controls">
        <button type="button" className="heating-effect-button" aria-pressed={currentOn}
          onClick={() => setCurrentOn((on) => !on)}>
          {currentOn ? 'Open switch' : 'Close switch'}
        </button>
        <p className="heating-effect-observation" aria-live="polite">
          <strong>{status}.</strong>{' '}
          {currentOn ? 'Current through the wire makes it warm.' : (warmth === 0 ? 'No current is flowing.' : 'With no current, the wire cools.')}
        </p>
      </div>
    </section>
  );
}
