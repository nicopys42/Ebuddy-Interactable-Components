import React, { useEffect, useState } from 'react';
import './BatteryComparisonPreview.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

export default function BatteryComparisonPreview() {
  const [level, setLevel] = useState(20);
  const [charging, setCharging] = useState(false);
  const [selected, setSelected] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useObservation('charge', level === 100,
    'Which cell can store energy again?',
    'The rechargeable cell can be charged for another use.');

  useEffect(() => {
    if (!charging) return undefined;
    const timer = window.setTimeout(() => {
      if (level >= 95) {
        setLevel(100);
        setCharging(false);
      } else {
        setLevel(level + 5);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [charging, level]);

  const showSingleUse = () => {
    setSelected('single-use');
    setAttempt(value => value + 1);
  };

  const charge = () => {
    setSelected('rechargeable');
    if (level < 100) setCharging(true);
  };

  return (
    <section className="battery-comparison" aria-labelledby="battery-comparison-title">
      <p className="battery-comparison-kicker">CELLS IN DAILY LIFE</p>
      <h2 id="battery-comparison-title">Can every cell be recharged?</h2>
      <p className="battery-comparison-intro">Compare two used cells. Choose each one to find out.</p>
      <div className="battery-comparison-stage">
        <div className="battery-comparison-cell-column">
          <h3>Single-use cell</h3>
          <button type="button" className="battery-comparison-choice" onClick={showSingleUse} aria-label="Can I charge it? Single-use cell">
            <span key={attempt} aria-hidden="true" className={`battery-comparison-cell single-use${attempt ? ' rejected' : ''}`}>
              <span className="battery-comparison-positive">+</span><span className="battery-comparison-name">SINGLE USE</span>
              <span className="battery-comparison-meter"><span style={{ height: '20%' }} /></span>
              <span className="battery-comparison-negative">−</span>
            </span>
            <span className="battery-comparison-action">Can I charge it?</span>
          </button>
        </div>
        <div className="battery-comparison-cell-column">
          <h3>Rechargeable cell</h3>
          <button type="button" className="battery-comparison-choice" onClick={charge} aria-label={`Charge rechargeable cell, ${level}%`}>
            <span className="battery-comparison-cell rechargeable" aria-hidden="true">
              <span className="battery-comparison-positive">+</span><span className="battery-comparison-name">RECHARGEABLE</span>
              <span className="battery-comparison-meter"><span style={{ height: `${level}%` }} /></span>
              <span className="battery-comparison-negative">−</span>
            </span>
            <span className="battery-comparison-level">{level}%</span>
            <span className="battery-comparison-action">{charging ? 'Charging…' : level === 100 ? 'Fully charged' : 'Charge cell'}</span>
          </button>
          {level === 100 && <button type="button" className="battery-comparison-reset" onClick={() => { setLevel(20); setSelected(null); }}>Use some charge</button>}
        </div>
      </div>
      <p className="battery-comparison-result" aria-live="polite">
        {selected === 'single-use' && 'A single-use cell cannot be recharged.'}
        {selected === 'rechargeable' && (charging ? 'The rechargeable cell is charging.' : 'The rechargeable cell is ready to use again.')}
      </p>
    </section>
  );
}
