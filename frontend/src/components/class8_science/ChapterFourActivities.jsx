import React, { useState } from 'react';
import MagneticEffectExperiment from './MagneticEffectExperiment.jsx';
import ElectromagnetExperiment from './ElectromagnetExperiment.jsx';
import './ChapterFourActivities.css';

export default function ChapterFourActivities() {
  const [activity, setActivity] = useState('4.1');

  return (
    <div className="chapter-four-activities">
      <nav className="chapter-four-selector" aria-label="Chapter 4 activities">
        <button type="button" aria-pressed={activity === '4.1'} onClick={() => setActivity('4.1')}>
          4.1 Compass and current
        </button>
        <button type="button" aria-pressed={activity === '4.2'} onClick={() => setActivity('4.2')}>
          4.2 Electromagnet
        </button>
      </nav>
      {activity === '4.1' ? <MagneticEffectExperiment /> : <ElectromagnetExperiment />}
    </div>
  );
}
