import React, { useState } from 'react';
import { Choices, Playback, Scene, useTimeline } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const radians = degrees => degrees * Math.PI / 180;
const latitude = radians(30);
const seasons = {
  'June solstice': {declination:23.44, date:'Around 21 June', rise:'north of east', set:'north of west'},
  'Equinoxes': {declination:0, date:'March and September', rise:'due east', set:'due west'},
  'December solstice': {declination:-23.44, date:'Around 21 December', rise:'south of east', set:'south of west'},
};

// An oblique view of the local horizon makes the northward shift visible at both ends of the day.
function project(east,north,up) {
  return [270 + 197*(.906*north-.423*east), 181 + 39*(.906*east+.423*north) - 144*up];
}
function dailyPath(declination) {
  const dec = radians(declination);
  const sunsetAngle = Math.acos(-Math.tan(latitude)*Math.tan(dec));
  function at(fraction) {
    const hour = (2*fraction-1)*sunsetAngle;
    const alongMeridian = Math.cos(dec)*Math.cos(hour);
    return project(-Math.cos(dec)*Math.sin(hour),
      Math.cos(latitude)*Math.sin(dec)-Math.sin(latitude)*alongMeridian,
      Math.sin(latitude)*Math.sin(dec)+Math.cos(latitude)*alongMeridian);
  }
  const points = Array.from({length:65},(_,i)=>at(i/64).join(','));
  return {at, curve:'M'+points.join(' L'), daylight:Math.round(24*60*sunsetAngle/Math.PI)};
}
const paths = Object.fromEntries(Object.entries(seasons).map(([name,season])=>[name,dailyPath(season.declination)]));
const directions = [['East',1,0],['West',-1,0],['North',0,1],['South',0,-1]];

export default function SunPaths() {
  const [season,setSeason] = useState('Equinoxes');
  const timeline = useTimeline(7000);
  useObservation('solstice', season === 'December solstice' && timeline.progress >= .95,
    'Follow the shortest of these three paths to sunset.',
    'At 30° north the December solstice has the shortest daylight of these paths.');
  const path = paths[season];
  const [x,y] = path.at(timeline.progress);
  const {date,rise,set} = seasons[season];
  const time = timeline.progress === 0 ? 'Sunrise' : timeline.progress === 1 ? 'Sunset'
    : Math.abs(timeline.progress-.5)<.006 ? 'Solar noon' : timeline.progress<.5 ? 'Morning' : 'Afternoon';
  return <Scene source="Our scientific heritage · p. 181" title="Does the Sun always rise due east?"
    prompt="View from 30° north. Dotted lines show the other seasons."
    note="Northward (Uttarayan), December → June. Southward (Dakshinayan), June → December.">
    <Choices label="Seasonal path" items={Object.keys(seasons)} value={season} onChange={setSeason}/>
    <svg className="sky-art sky-ground" viewBox="0 0 540 265" role="img" aria-label={`${season}, ${time}. The Sun rises ${rise} and sets ${set}.`}>
      <text x="17" y="26">{date}</text>
      <ellipse cx="270" cy="181" rx="197" ry="39" fill="#d0d7b2" stroke="#9bad90"/>
      {directions.map(([name,east,north])=>{
        const [hx,hy]=project(east,north,0);
        return <g key={name}>
          <path d={`M270 181 L${hx} ${hy}`} stroke="#9aaa89" strokeDasharray="3 5"/>
          <text x={hx} y={hy+21} textAnchor="middle">{name}</text>
        </g>;
      })}
      {Object.keys(paths).filter(name=>name!==season).map(name=><path key={name} d={paths[name].curve}
        fill="none" stroke="#638b9a" strokeWidth="1.6" strokeDasharray="4 5"/>)}
      <path d={path.curve} fill="none" stroke="#ad5c1e" strokeWidth="2.8"/>
      {[0,1].map(t=>{
        const [px,py]=path.at(t);
        return <circle key={t} cx={px} cy={py} r="3.5" fill="#ad5c1e"/>;
      })}
      <g transform="translate(270 181)">
        <path d="M-5 0 l3 -9 -1 -7 h6 l-1 7 4 9 M-2 -14 l-6 6 M2 -14 l6 4" fill="none" stroke="#395c58" strokeWidth="2.8" strokeLinecap="round"/>
        <circle cy="-21" r="4" fill="#395c58"/>
      </g>
      <circle cx={x} cy={y} r="11" fill="#ffcf64" stroke="#a45c24" strokeWidth="2.2"/>
    </svg>
    <Playback timeline={timeline} label="Across the day" valueText={time} playLabel="Follow the Sun"/>
    <p className="sky-feedback" aria-live="polite">Sunrise {rise} · Sunset {set} · About {Math.floor(path.daylight/60)} h {path.daylight%60?path.daylight%60+' min ':''}of daylight.</p>
  </Scene>;
}
