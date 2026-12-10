import React, { useState } from 'react';
import MagneticEffectExperiment from './chapter4/MagneticEffectExperiment.jsx';
import ElectromagnetExperiment from './chapter4/ElectromagnetExperiment.jsx';
import CoilCompassExperiment from './chapter4/CoilCompassExperiment.jsx';
import HeatingEffectExperiment from './chapter4/HeatingEffectExperiment.jsx';
import LiftingMagnetPreview from './chapter4/LiftingMagnetPreview.jsx';
import ApplianceHeatingPreview from './chapter4/ApplianceHeatingPreview.jsx';
import VoltaicCellPreview from './chapter4/VoltaicCellPreview.jsx';
import LemonBatteryPreview from './chapter4/LemonBatteryPreview.jsx';
import DryCellPreview from './chapter4/DryCellPreview.jsx';
import BatteryComparisonPreview from './chapter4/BatteryComparisonPreview.jsx';
import PuriCuriosity from './chapter1/PuriCuriosity.jsx';
import SandAndStars from './chapter1/SandAndStars.jsx';
import WireAndHeater from './chapter1/WireAndHeater.jsx';
import BallCuriosity from './chapter1/BallCuriosity.jsx';
import ChapterTenActivities, { opticsTopics } from './chapter10/ChapterTenActivities.jsx';
import ChapterTwoActivities, { livingTopics } from './chapter2/ChapterTwoActivities.jsx';
import { WaterDropCuriosity, SpoonCuriosity, SugarCuriosity } from './chapter1/MoreCuriosities.jsx';
import './ClassEightScienceActivities.css';

export default function ClassEightScienceActivities() {
  const [activity, setActivity] = useState('4.1');
  const [chapter, setChapter] = useState('4');
  const [curiosity, setCuriosity] = useState('puri');
  const [opticsTopic, setOpticsTopic] = useState('10.1');
  const [livingTopic, setLivingTopic] = useState('2.1');
  const hasTopics = ['1', '2', '4', '10'].includes(chapter);
  const curiosityComponents = { puri: PuriCuriosity, sand: SandAndStars, heater: WireAndHeater, ball: BallCuriosity, water: WaterDropCuriosity, spoon: SpoonCuriosity, sugar: SugarCuriosity };
  const CuriosityComponent = curiosityComponents[curiosity] || PuriCuriosity;
  const sectionFor = { '4.1': '4.1', '4.2': '4.1.1', '4.3': '4.1.1', '4.2.2': '4.1.2', '4.5': '4.2', appliance: '4.2', voltaic: '4.3.1', lemon: '4.3.1', drycell: '4.3.2', battery: '4.3.3' };
  const defaultActivity = { '4.1': '4.1', '4.1.1': '4.2', '4.1.2': '4.2.2', '4.2': '4.5', '4.3.1': 'voltaic', '4.3.2': 'drycell', '4.3.3': 'battery' };
  const section = sectionFor[activity];
  const chapters = [
    'Exploring the Investigative World of Science', 'The Invisible Living World: Beyond Our Naked Eye',
    'Health: The Ultimate Treasure', 'Electricity: Magnetic and Heating Effects', 'Exploring Forces',
    'Pressure, Winds, Storms, and Cyclones', 'Particulate Nature of Matter',
    'Nature of Matter: Elements, Compounds, and Mixtures', 'The Amazing World of Solutes, Solvents, and Solutions',
    'Light: Mirrors and Lenses', 'Keeping Time with the Skies', 'How Nature Works in Harmony',
    'Our Home: Earth, a Unique Life Sustaining Planet',
  ];

  return (
    <div className="chapter-four-activities">
      <div className="chapter-four-selector">
        <label>Chapter
          <select aria-label="Chapter" value={chapter} onChange={(event) => setChapter(event.target.value)}>
            {chapters.map((title, index) => <option key={title} value={String(index + 1)}>{String(index + 1).padStart(2, '0')} - {title}</option>)}
          </select>
        </label>
        <label>Topic
          <select aria-label="Topic" value={({ '1': curiosity, '2': livingTopic, '4': section, '10': opticsTopic })[chapter] || ''} onChange={(event) => {
            const topic = event.target.value;
            if (chapter === '4') setActivity(defaultActivity[topic]);
            if (chapter === '1') setCuriosity(topic);
            if (chapter === '10') setOpticsTopic(topic);
            if (chapter === '2') setLivingTopic(topic);
          }} disabled={!hasTopics}>
            {!hasTopics && <option value="">No activities available yet</option>}
            {chapter === '2' && Object.entries(livingTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '10' && Object.entries(opticsTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '1' && <><option value="puri">A question to explore - Why is one side of a puri thinner?</option><option value="sand">A question to explore - Sand or stars?</option><option value="heater">A question to explore - Electricity and heat</option><option value="ball">A question to explore - A ball in the air</option><option value="water">A question to explore - A drop of water</option><option value="spoon">A question to explore - Reflections in a spoon</option><option value="sugar">A question to explore - Where did the sugar go?</option></>}
            {chapter === '4' && <>
              <option value="4.1">4.1 - Does an Electric Current Have a Magnetic Effect?</option>
              <option value="4.1.1">4.1.1 - Electromagnets</option>
              <option value="4.1.2">4.1.2 - Lifting Electromagnets</option>
              <option value="4.2">4.2 - Does a Current Carrying Wire Get Hot?</option>
              <option value="4.3.1">4.3.1 - Voltaic Cell</option>
              <option value="4.3.2">4.3.2 - Dry Cells</option>
              <option value="4.3.3">4.3.3 - Rechargeable Batteries</option>
            </>}
          </select>
        </label>
      </div>
      {chapter === '2' && <ChapterTwoActivities topic={livingTopic} />}
      {chapter === '10' && <ChapterTenActivities key={opticsTopic} topic={opticsTopic} />}
      {chapter === '1' && <CuriosityComponent />}
      {!hasTopics && <p className="chapter-four-empty">Activities for this chapter are not available yet.</p>}
      {chapter === '4' && <>
      {section === '4.1.1' && <nav className="chapter-four-examples" aria-label="Electromagnet activities">
        <button type="button" aria-pressed={activity === '4.2'} onClick={() => setActivity('4.2')}>Activity 4.2 - Make an electromagnet</button>
        <button type="button" aria-pressed={activity === '4.3'} onClick={() => setActivity('4.3')}>Activities 4.3 and 4.4 - Coil and compass</button>
      </nav>}
      {section === '4.2' && <nav className="chapter-four-examples" aria-label="Heating effect examples">
        <button type="button" aria-pressed={activity === '4.5'} onClick={() => setActivity('4.5')}>Activity 4.5 - Nichrome wire</button>
        <button type="button" aria-pressed={activity === 'appliance'} onClick={() => setActivity('appliance')}>Inside a kettle</button>
      </nav>}
      {section === '4.3.1' && <nav className="chapter-four-examples" aria-label="Voltaic cell activities">
        <button type="button" aria-pressed={activity === 'voltaic'} onClick={() => setActivity('voltaic')}>Build a Voltaic cell</button>
        <button type="button" aria-pressed={activity === 'lemon'} onClick={() => setActivity('lemon')}>Activity 4.6 - Lemon battery</button>
      </nav>}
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
      </>}
    </div>
  );
}
