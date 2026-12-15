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
import ChapterSevenActivities, { matterTopics } from './chapter7/ChapterSevenActivities.jsx';
import ChapterElevenActivities, { skyTopics } from './chapter11/ChapterElevenActivities.jsx';
import ChapterSixActivities, { pressureTopics } from './chapter6/ChapterSixActivities.jsx';
import ChapterFiveActivities, { forceTopics } from './chapter5/ChapterFiveActivities.jsx';
import ChapterNineActivities, { solutionTopics } from './chapter9/ChapterNineActivities.jsx';
import { WaterDropCuriosity, SpoonCuriosity, SugarCuriosity } from './chapter1/MoreCuriosities.jsx';
import './ClassEightScienceActivities.css';
import { ChapterFieldNotes } from './ScienceDiscoveries.jsx';

export default function ClassEightScienceActivities() {
  const [activity, setActivity] = useState('4.1');
  const [chapter, setChapter] = useState('4');
  const [curiosity, setCuriosity] = useState('puri');
  const [opticsTopic, setOpticsTopic] = useState('10.1');
  const [livingTopic, setLivingTopic] = useState('2.1');
  const [matterTopic, setMatterTopic] = useState('7.1');
  const [skyTopic, setSkyTopic] = useState('11.1');
  const [pressureTopic, setPressureTopic] = useState('6.1');
  const [forceTopic, setForceTopic] = useState('5.1');
  const [solutionTopic, setSolutionTopic] = useState('9.1');
  const hasTopics = ['1', '2', '4', '5', '6', '7', '9', '10', '11'].includes(chapter);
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
          <select aria-label="Topic" value={({ '1': curiosity, '2': livingTopic, '4': section, '5': forceTopic, '6': pressureTopic, '7': matterTopic, '9': solutionTopic, '10': opticsTopic, '11': skyTopic })[chapter] || ''} onChange={(event) => {
            const topic = event.target.value;
            if (chapter === '4') setActivity(defaultActivity[topic]);
            if (chapter === '1') setCuriosity(topic);
            if (chapter === '10') setOpticsTopic(topic);
            if (chapter === '2') setLivingTopic(topic);
            if (chapter === '7') setMatterTopic(topic);
            if (chapter === '11') setSkyTopic(topic);
            if (chapter === '6') setPressureTopic(topic);
            if (chapter === '5') setForceTopic(topic);
            if (chapter === '9') setSolutionTopic(topic);
          }} disabled={!hasTopics}>
            {!hasTopics && <option value="">No activities available yet</option>}
            {chapter === '9' && Object.entries(solutionTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '5' && Object.entries(forceTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '6' && Object.entries(pressureTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '11' && Object.entries(skyTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '2' && Object.entries(livingTopics).map(([number, topic]) =>
              <option key={number} value={number}>{number} - {topic.title}</option>)}
            {chapter === '7' && Object.entries(matterTopics).map(([number, topic]) =>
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
      {chapter === '9' && <ChapterNineActivities key={solutionTopic} topic={solutionTopic} />}
      {!hasTopics && <p className="chapter-four-empty">Activities for this chapter are not available yet.</p>}
      {hasTopics && chapter !== '9' && <ChapterFieldNotes key={chapter} chapter={chapter}>
      {chapter === '2' && <ChapterTwoActivities topic={livingTopic} />}
      {chapter === '5' && <ChapterFiveActivities key={forceTopic} topic={forceTopic} />}
      {chapter === '6' && <ChapterSixActivities key={pressureTopic} topic={pressureTopic} />}
      {chapter === '11' && <ChapterElevenActivities key={skyTopic} topic={skyTopic} />}
      {chapter === '7' && <ChapterSevenActivities key={matterTopic} topic={matterTopic} />}
      {chapter === '10' && <ChapterTenActivities key={opticsTopic} topic={opticsTopic} />}
      {chapter === '1' && <CuriosityComponent />}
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
      </ChapterFieldNotes>}
    </div>
  );
}
