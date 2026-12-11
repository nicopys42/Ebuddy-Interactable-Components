import React, { useState } from 'react';
import BucketHandles from './BucketHandles.jsx';
import WaterColumns from './WaterColumns.jsx';
import BottlePressure from './BottlePressure.jsx';
import PaperLift from './PaperLift.jsx';
import BalloonTransfer from './BalloonTransfer.jsx';
import CoastalBreezes from './CoastalBreezes.jsx';
import BlowingBalloons from './BlowingBalloons.jsx';
import StormFormation from './StormFormation.jsx';
import LightningFormation from './LightningFormation.jsx';
import CycloneFormation from './CycloneFormation.jsx';
import './chapter6.css';

export const pressureTopics = {
  '6.1': {title:'Pressure', examples:{
    'Buckets and handles':BucketHandles, 'Water columns and balloons':WaterColumns, 'Water pushes sideways':BottlePressure,
  }},
  '6.2': {title:'Pressure Exerted by Air', examples:{'Stick and chart paper':PaperLift}},
  '6.3': {title:'Formation of Wind', examples:{'Connect the balloons':BalloonTransfer,'Sea and land breezes':CoastalBreezes}},
  '6.4': {title:'High-Speed Winds Result in Lowering of Air Pressure', examples:{
    'Blow between balloons':BlowingBalloons,
  }},
  '6.5': {title:'Storms, Thunderstorms, and Lightning', examples:{
    'How a storm begins':StormFormation, 'Lightning and thunder':LightningFormation,
  }},
  '6.6': {title:'Cyclone', examples:{'Build a cyclone':CycloneFormation}},
};

export default function ChapterSixActivities({ topic }) {
  const examples = pressureTopics[topic].examples;
  const names = Object.keys(examples);
  const [selected,setSelected] = useState(names[0]);
  const Activity = examples[selected];
  return <div className="pressure-chapter">
    {names.length>1 && <nav className="chapter-four-examples" aria-label="Chapter 6 activities">
      {names.map(name=><button type="button" key={name} aria-pressed={name===selected} onClick={()=>setSelected(name)}>{name}</button>)}
    </nav>}
    <Activity/>
  </div>;
}
