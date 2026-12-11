import React, { useState } from 'react';
import { Choices, Playback, Scene, useTimeline } from '../chapter2/LabControls.jsx';
import { MoonDisc } from './Moon.jsx';

const festivals = {
  Diwali: ['New Moon','In Kartika, the sunlit half faces away from Earth.','The new Moon of Kartika marks Diwali.'],
  Holi: ['Full Moon','In Phalguna, the whole disc facing Earth looks bright.','The full Moon of Phalguna marks Holi.'],
  'Buddha Purnima': ['Full Moon','In Vaisakha, the Moon looks round and bright from Earth.','Buddha Purnima falls on the full Moon of Vaisakha.'],
  'Eid-ul-Fitr': ['Crescent','At the end of Ramazan, people look for the first thin sliver of light.','The sighting of the new crescent marks Eid-ul-Fitr.'],
};

export function Festivals() {
  const [festival,setFestival]=useState('Diwali');
  const [answer,setAnswer]=useState('');
  const [phase,clue,explanation]=festivals[festival];
  return <Scene source="Section 11.3 · pp. 183–184" title="Which Moon goes with this festival?"
    prompt="Choose a festival, read its calendar clue, then pick the sky you would expect."
    note={festival==='Eid-ul-Fitr'?'Twelve lunar months are shorter than a solar year, so Eid moves through the seasons over the years.':'In a luni-solar calendar the lunar date determines the festival. An extra month from time to time keeps it near the same season.'}>
    <Choices label="Festival" items={Object.keys(festivals)} value={festival} onChange={v=>{setFestival(v);setAnswer('')}}/>
    <p className="sky-clue">{clue}</p>
    <div className="sky-moons">{[['Crescent',.56],['Full Moon',0],['New Moon',.5]].map(([name,t])=><button type="button" key={name} aria-pressed={answer===name} onClick={()=>setAnswer(name)}>
      <svg viewBox="0 0 90 70" aria-hidden="true"><MoonDisc x={45} y={35} r={24} t={t}/></svg>{name}</button>)}</div>
    <p aria-live="polite" className="sky-feedback">{answer && (answer===phase?'Yes. '+explanation:'Look again. '+clue)}</p>
  </Scene>;
}

const stars=Array.from({length:48},(_,i)=>[12+((i*151+i*i*3)%535),14+((i*83+i*i*5)%147)]);
export function Satellites() {
  const timeline=useTimeline(12000);
  const [pick,setPick]=useState('');
  const t=timeline.progress;
  const targets=[['A',128,69],['B',68+416*t,132-78*Math.sin(Math.PI*t)-25*t],['C',420,95]];
  return <Scene source="Activity 11.4 · pp. 185–186" title="Which light is an artificial satellite?"
    prompt="Play the dusk sky. Watch the three labelled lights against the stars, then choose the one travelling across the sky."
    note="After sunset, an orbiting satellite can still reflect sunlight. Satellites help us navigate, send messages and track storms. Cartosat maps Earth, and AstroSat studies stars and other celestial objects.">
    <svg className="sky-art" viewBox="0 0 560 214" role="img" aria-label={`Dusk sky. Light B is ${t<.33?'towards the left':t<.67?'overhead':'towards the right'}. Lights A and C hold their positions.`}>
      {stars.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%4===0?1.7:1} fill="#c7dae5"/>)}
      <path d="M0 176 L50 161 72 168 123 149 176 170 212 163 276 179 330 163 365 170 423 150 464 166 504 156 560 168 V214 H0Z" fill="#344e57"/>
      <path d="M0 191 Q115 170 190 190 T389 186 T560 182 V214 H0Z" fill="#203a3e"/>
      {targets.map(([name,x,y])=><g key={name} transform={`translate(${x} ${y})`} style={{cursor:'pointer'}}
        onClick={()=>setPick(name)}>
        <circle r="19" fill="transparent"/>
        <circle r="3.3" fill="#fff1bd"/><circle r="9" fill="none" stroke="#c2cbd1" strokeDasharray="2 4"/>
        <text x="13" y="5">{name}</text></g>)}
    </svg>
    <Playback timeline={timeline} label="Sky watch" valueText={t===0?'Start':t===1?'End of pass':'In view'} playLabel="Watch the sky"/>
    <Choices label="Which light is moving?" items={['A','B','C']} value={pick} onChange={setPick}/>
    <p className="sky-feedback" aria-live="polite">{pick && (pick==='B'?'Yes. B changes position relative to the background stars.':'Follow '+pick+' against the ridge. It stays in the same place during this short watch.')}</p>
  </Scene>;
}
