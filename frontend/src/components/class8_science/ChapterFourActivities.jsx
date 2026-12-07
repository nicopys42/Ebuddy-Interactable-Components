import React, { useState } from 'react';
import MagneticEffectExperiment from './MagneticEffectExperiment.jsx';
import ElectromagnetExperiment from './ElectromagnetExperiment.jsx';
import CoilCompassExperiment from './CoilCompassExperiment.jsx';
import HeatingEffectExperiment from './HeatingEffectExperiment.jsx';
import LiftingMagnetPreview from './LiftingMagnetPreview.jsx';
import ApplianceHeatingPreview from './ApplianceHeatingPreview.jsx';
import VoltaicCellPreview from './VoltaicCellPreview.jsx';
import LemonBatteryPreview from './LemonBatteryPreview.jsx';
import DryCellPreview from './DryCellPreview.jsx';
import BatteryComparisonPreview from './BatteryComparisonPreview.jsx';
import './ChapterFourActivities.css';

export default function ChapterFourActivities() {
  const [activity, setActivity] = useState('4.1');

  return (
    <div className="chapter-four-activities">
      <nav className="chapter-four-selector" aria-label="Chapter 4 activities">
        <button type="button" aria-pressed={activity === '4.1'} onClick={() => setActivity('4.1')}>
          4.1 Compass and current
        </button>
        <button type="button" aria-pressed={activity.startsWith('4.2')} onClick={() => setActivity('4.2')}>
          4.2 Electromagnet
        </button>
        <button type="button" aria-pressed={activity === '4.3'} onClick={() => setActivity('4.3')}>
          4.3–4.4 Coil and compass
        </button>
        <button type="button" aria-pressed={activity === '4.5' || activity === 'appliance'} onClick={() => setActivity('4.5')}>
          4.5 Heating effect
        </button>
        <button type="button" aria-pressed={['voltaic', 'lemon', 'drycell', 'battery'].includes(activity)} onClick={() => setActivity('voltaic')}>
          Electric cells
        </button>
      </nav>
      {activity.startsWith('4.2') && (
        <nav className="chapter-four-selector chapter-four-subselector" aria-label="Electromagnet examples">
          <button type="button" aria-pressed={activity === '4.2'} onClick={() => setActivity('4.2')}>4.2 Experiment</button>
          <button type="button" aria-pressed={activity === '4.2.2'} onClick={() => setActivity('4.2.2')}>4.2.2 Lifting crane</button>
        </nav>
      )}
      {(activity === '4.5' || activity === 'appliance') && (
        <nav className="chapter-four-selector chapter-four-subselector" aria-label="Heating examples">
          <button type="button" aria-pressed={activity === '4.5'} onClick={() => setActivity('4.5')}>4.5 Wire</button>
          <button type="button" aria-pressed={activity === 'appliance'} onClick={() => setActivity('appliance')}>Inside a kettle</button>
        </nav>
      )}
      {['voltaic', 'lemon', 'drycell', 'battery'].includes(activity) && (
        <nav className="chapter-four-selector chapter-four-subselector" aria-label="Electric cell examples">
          <button type="button" aria-pressed={activity === 'voltaic'} onClick={() => setActivity('voltaic')}>Inside a Voltaic cell</button>
          <button type="button" aria-pressed={activity === 'lemon'} onClick={() => setActivity('lemon')}>4.6 Lemon battery</button>
          <button type="button" aria-pressed={activity === 'drycell'} onClick={() => setActivity('drycell')}>Inside a dry cell</button>
          <button type="button" aria-pressed={activity === 'battery'} onClick={() => setActivity('battery')}>Compare cells</button>
        </nav>
      )}
      {activity === '4.1' && <MagneticEffectExperiment />}
      {activity === '4.2' && <ElectromagnetExperiment />}
      {activity === '4.2.2' && <LiftingMagnetPreview />}
      {activity === '4.3' && <CoilCompassExperiment />}
      {activity === '4.5' && <HeatingEffectExperiment />}
      {activity === 'appliance' && <ApplianceHeatingPreview />}
      {activity === 'voltaic' && <VoltaicCellPreview />}
      {activity === 'lemon' && <LemonBatteryPreview />}
      {activity === 'drycell' && <DryCellPreview />}
      {activity === 'battery' && <BatteryComparisonPreview />}
    </div>
  );
}
