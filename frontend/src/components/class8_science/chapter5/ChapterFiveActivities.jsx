import React, { useState } from 'react';
import { ShapeChange } from './ContactForces.jsx';
import Cycling from './Cycling.jsx';
import StartMotion from './StartMotion.jsx';
import Driving from './Driving.jsx';
import Deflection from './Deflection.jsx';
import Friction from './Friction.jsx';
import MuscularForce from './MuscularForce.jsx';
import RingMagnets from './RingMagnets.jsx';
import StaticAttraction from './StaticAttraction.jsx';
import Gravity from './Gravity.jsx';
import SpringBalance from './SpringBalance.jsx';
import Buoyancy from './Buoyancy.jsx';
import FloatAndSink from './FloatAndSink.jsx';
import './chapter5.css';

export const forceTopics={
  '5.1':{title:'What Is a Force?',examples:{'Cycling on a slope':Cycling}},
  '5.2':{title:'What Can a Force Do?',examples:{'Start motion':StartMotion,'Change speed':Driving,'Change direction':Deflection,'Change shape':ShapeChange}},
  '5.4.1':{title:'Contact Forces',examples:{'Muscular force':MuscularForce,'Friction':Friction}},
  '5.4.2':{title:'Non-contact Forces',examples:{'Magnetic force':RingMagnets,'Electrostatic force':StaticAttraction,'Gravitational force':Gravity}},
  '5.5':{title:'Weight and Its Measurement',examples:{'Spring balance':SpringBalance}},
  '5.6':{title:'Floating and Sinking',examples:{'Push down a floating bottle':Buoyancy,'Floating versus sinking':FloatAndSink}},
};

export default function ChapterFiveActivities({topic}) {
  const examples=forceTopics[topic].examples, names=Object.keys(examples);
  const [selected,setSelected]=useState(names[0]);
  const active=Object.hasOwn(examples,selected)?selected:names[0];
  const Activity=examples[active];
  return <div className="forces-chapter">
    {names.length>1&&<nav className="chapter-four-examples" aria-label="Chapter 5 activities">
      {names.map(name=><button type="button" key={name} aria-pressed={active===name} onClick={()=>setSelected(name)}>{name}</button>)}
    </nav>}
    <Activity/>
  </div>;
}
