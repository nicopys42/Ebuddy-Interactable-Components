import React, { useState } from 'react';
import MagneticEffectExperiment from './MagneticEffectExperiment.jsx';
import ElectromagnetExperiment from './ElectromagnetExperiment.jsx';
import HeatingEffectExperiment from './HeatingEffectExperiment.jsx';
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
        <button type="button" aria-pressed={activity === '4.5'} onClick={() => setActivity('4.5')}>
          4.5 Heating effect
        </button>
      </nav>
      {activity === '4.1' && <MagneticEffectExperiment />}
      {activity === '4.2' && <ElectromagnetExperiment />}
      {activity === '4.5' && <HeatingEffectExperiment />}
    </div>
  );
}
