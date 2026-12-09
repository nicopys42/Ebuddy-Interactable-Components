import React, { useState } from 'react';
import ImageBench from './ImageBench.jsx';
import { RoadMirror, WaterLens } from './EverydayOptics.jsx';
import DentalMirror from './DentalMirror.jsx';
import { MirrorBeams, LensBeams, TorchTarget } from './LightPaths.jsx';
import './optics.css';

export const opticsTopics = {
  '10.1': { title: 'What Are Spherical Mirrors?', scenes: ['Turn the spoon'] },
  '10.2': { title: 'What Are the Characteristics of Images Formed by Spherical Mirrors?', scenes: ['Car side-view mirror', 'Dental mirror'] },
  '10.3': { title: 'What Are the Laws of Reflection?', scenes: ['Aim the torch', 'Parallel beams and mirrors'] },
  '10.4': { title: 'What Is a Lens?', scenes: ['Water-drop magnifier', 'Boat through a lens', 'Parallel beams and lenses'] },
};

const scenes = {
  'Turn the spoon': <ImageBench />,
  'Car side-view mirror': <RoadMirror />,
  'Dental mirror': <DentalMirror />,
  'Aim the torch': <TorchTarget />,
  'Parallel beams and mirrors': <MirrorBeams />,
  'Water-drop magnifier': <WaterLens />,
  'Boat through a lens': <ImageBench lens />,
  'Parallel beams and lenses': <LensBeams />,
};

export default function ChapterTenActivities({ topic }) {
  const activities = opticsTopics[topic].scenes;
  const [scene, setScene] = useState(activities[0]);
  return <>
    {activities.length > 1 && <nav className="chapter-four-examples" aria-label="Experiments in this topic">
      {activities.map(name => <button type="button" key={name} aria-pressed={scene === name}
        onClick={() => setScene(name)}>{name}</button>)}
    </nav>}
    {scenes[scene]}
  </>;
}
