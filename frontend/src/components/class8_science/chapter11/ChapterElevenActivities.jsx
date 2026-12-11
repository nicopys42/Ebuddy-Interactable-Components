import React, { useState } from 'react';
import { MoonOrbit, MoonSky } from './Moon.jsx';
import MoonReturn from './MoonReturn.jsx';
import MoonFace from './MoonFace.jsx';
import Eclipses from './Eclipses.jsx';
import SunPaths from './SunPaths.jsx';
import { CalendarCycles, Shadow } from './Calendars.jsx';
import { Festivals, Satellites } from './SkyWatch.jsx';
import './chapter11.css';

export const skyTopics = {
  '11.1': {title:'How Does the Moon’s Appearance Change and Why?', examples:{
    'Orbit and phases':MoonOrbit, 'Locate the Moon':MoonSky, 'Same face of the Moon':MoonFace,
    'Why 50 minutes later?':MoonReturn, 'Solar and lunar eclipses':Eclipses,
  }},
  '11.2': {title:'How Did Calendars Come into Existence?', examples:{
    'Measure a solar day':Shadow, 'The Sun’s seasonal paths':SunPaths,
    'Compare calendar cycles':CalendarCycles,
  }},
  '11.3': {title:'Are Festivals Related to Astronomical Phenomena?', examples:{'Festival Moons':Festivals}},
  '11.4': {title:'Why Do We Launch Artificial Satellites in Space?', examples:{'Spot a satellite':Satellites}},
};

export default function ChapterElevenActivities({ topic }) {
  const examples=skyTopics[topic].examples;
  const names=Object.keys(examples);
  const [selected,setSelected]=useState(names[0]);
  const Preview=examples[selected];
  return <div className="sky-chapter">
    {names.length>1 && <nav className="chapter-four-examples" aria-label="Chapter 11 activities">
      {names.map(name=><button type="button" key={name} aria-pressed={name===selected} onClick={()=>setSelected(name)}>{name}</button>)}
    </nav>}
    <Preview/>
  </div>;
}
