import React, { useEffect, useState } from 'react';
import './BatteryComparisonPreview.css';

export default function BatteryComparisonPreview() {
  const [level, setLevel] = useState(20);
  const [charging, setCharging] = useState(false);
  const [message, setMessage] = useState('Choose a cell to see what happens.');

  useEffect(() => {
    if (!charging) return undefined;
    const timer = window.setTimeout(() => {
      if (level >= 95) {
        setLevel(100);
        setCharging(false);
        setMessage('The rechargeable cell is charged and can be used again.');
      } else {
        setLevel(level + 5);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [charging, level]);

  const showSingleUse = () => {
    setCharging(false);
    setMessage('A single-use cell is not designed to be recharged. Never put one in a charger.');
  };

  const charge = () => {
    if (level === 100) {
      setMessage('This cell is already charged. Use some charge to try again.');
      return;
    }
    setMessage('A suitable charger restores charge to this rechargeable cell.');
    setCharging(true);
  };

  return (
    <section className="battery-comparison" aria-labelledby="battery-comparison-title">
      <p className="battery-comparison-kicker">CELLS IN DAILY LIFE</p>
      <h2 id="battery-comparison-title">Can every cell be recharged?</h2>
      <p className="battery-comparison-intro">Compare two used cells. Choose each one to find out.</p>
      <div className="battery-comparison-stage">
        <div className="battery-comparison-cell-column">
          <h3>Single-use cell</h3>
          <div className="battery-comparison-cell single-use" aria-label="Single-use cell, low charge">
            <span className="battery-comparison-positive">+</span><span className="battery-comparison-name">SINGLE USE</span>
            <span className="battery-comparison-meter"><span style={{ height: '20%' }} /></span>
            <span className="battery-comparison-negative">−</span>
          </div>
          <button type="button" onClick={showSingleUse}>Can I charge it?</button>
        </div>
        <div className="battery-comparison-cell-column">
          <h3>Rechargeable cell</h3>
          <div className={`battery-comparison-cell rechargeable${charging ? ' charging' : ''}`} role="img" aria-label={`Rechargeable cell, ${level}% charge`}>
            <span className="battery-comparison-positive">+</span><span className="battery-comparison-name">RECHARGEABLE</span>
            <span className="battery-comparison-meter"><span style={{ height: `${level}%` }} /></span>
            <span className="battery-comparison-negative">−</span>
          </div>
          <span className="battery-comparison-level">{level}%</span>
          <button type="button" onClick={charge} disabled={charging}>{charging ? 'Charging…' : 'Charge cell'}</button>
          {level > 20 && !charging && <button type="button" className="battery-comparison-reset" onClick={() => { setLevel(20); setMessage('The rechargeable cell has been used. You can charge it again.'); }}>Use some charge</button>}
        </div>
      </div>
      <p className="battery-comparison-result" aria-live="polite">{message}</p>
      <p className="battery-comparison-note">Illustration only. Rechargeable cells also wear out after many uses; use the correct charger for the cell.</p>
    </section>
  );
}
