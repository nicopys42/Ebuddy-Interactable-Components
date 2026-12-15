import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

function Bucket({ broad, onLift }) {
  const [lift,setLift] = useState(0);
  const name = broad?'Broad':'Narrow';
  const holding = lift>8;
  const contact = broad?22:5;
  const handlePath = 'M67 202 C60 154 85 105 116 105 H168 C200 105 221 154 213 202';
  const ink = broad?'#a37239':'#b54f38';
  return <figure className="bucket-comparison">
    <svg className="pressure-art pressure-drag-art" viewBox="0 0 280 354" role="group" aria-label={name+' handle. Same bucket weight, 50 N. '+(holding?(broad?'Weight spread over a larger area of the hand.':'Weight concentrated on a small area of the hand.'):'Drag upwards to lift the bucket.')}>
      <text x="140" y="25" textAnchor="middle" className="pressure-strong">{name} handle</text>
      <path d="M10 321 H270" stroke="#b6bba2" strokeWidth="2"/>
      <g transform={`translate(0 ${-lift*.5})`}>
        <path d={handlePath} fill="none" stroke={broad?'#47746c':'#657977'} strokeWidth={contact} strokeLinecap="round"/>
        <path d={handlePath} fill="none" stroke={broad?'#8fb3a4':'#a2b1ac'} strokeWidth={broad?3:1} strokeLinecap="round"/>
        <path d="M121 68 H150 L151 78 Q165 79 170 87 L176 103 Q180 117 168 120 H121 Q109 119 109 109 L113 95 Q115 90 121 90Z"
          fill="#dfb38b" stroke="#98745c" strokeWidth="1.8"/>
        <path d="M151 83 Q137 82 132 90 L130 99 Q132 107 138 101 L143 93 L157 95" fill="#ecc5a0" stroke="#98745c" strokeWidth="1.5"/>
        <path d="M118 108 v8 M128 109 v9 M138 109 v9 M148 109 v9 M158 108 v9" stroke="#ae8769" strokeWidth="1.2"/>
        <path d={`M117 107 H167`} stroke={holding?ink:'#876948'} strokeWidth={contact+4} strokeLinecap="round" opacity={holding?.3:.12}/>
        <path d="M116 105 H168" stroke={broad?'#47746c':'#657977'} strokeWidth={contact} strokeLinecap="round"/>
        {broad && <path d="M119 102 H165 M119 108 H165" stroke="#8fb3a4" strokeWidth="1.5"/>}
        <path d="M64 200 L79 302 Q80 312 94 314 H186 Q200 312 201 302 L216 200Z" fill="#b5d1cb" stroke="#5c827b" strokeWidth="2.4"/>
        <path d="M68 219 H212 L201 302 Q200 312 186 314 H94 Q80 312 79 302Z" fill="#85b5c1"/>
        <ellipse cx="140" cy="219" rx="72" ry="9" fill="#b8dce0" stroke="#649eac" strokeWidth="1.6"/>
        <ellipse cx="140" cy="200" rx="76" ry="10" fill="none" stroke="#5c827b" strokeWidth="3"/>
        <path d="M83 235 L90 289" stroke="#d9e9df" strokeWidth="4" strokeLinecap="round"/>
        <text x="140" y="264" textAnchor="middle" className="pressure-strong">50 N</text>
        <path d="M140 271 v23 m-5 -6 5 6 5 -6" fill="none" stroke="#375950" strokeWidth="2"/>
        <DragControl label={name+' bucket handle'} min={0} max={70} value={lift}
          valueText={holding?'Lifted. '+(broad?'Less pressure on the hand.':'More pressure on the hand.'):'On the ground'}
          fromPoint={p=>(105-p.y)*2} onChange={value => { setLift(value); if (value > 8) onLift(true); }}>
          <rect x="100" y="72" width="83" height="60" rx="10" fill="transparent"/>
          <path d="M188 95 v-14 m-4 4 4 -4 4 4" stroke="#466e61" strokeWidth="2" fill="none"/>
        </DragControl>
      </g>
    </svg>
  </figure>;
}

export default function BucketHandles() {
  const [thin, setThin] = useState(false);
  const [wide, setWide] = useState(false);
  useObservation('handles', thin && wide, 'Lift each bucket. Which handle presses harder?',
    'At the same weight, the narrow handle puts more pressure on the hand.');
  return <Scene source="Section 6.1 · pp. 81–82" title="Which bucket handle would you rather hold?">
    <div className="pressure-columns">
      <Bucket onLift={setThin}/>
      <Bucket broad onLift={setWide}/>
    </div>
    <div className="bucket-contact">
      <div className="bucket-contact-pair">
        {[false,true].map(broad=><figure key={String(broad)}>
          <svg viewBox="0 0 250 104" role="img" aria-label={broad?'Broad handle, force spread over a larger contact area.':'Thin handle, same force concentrated on a smaller contact area.'}>
            <path d="M12 78 Q64 69 125 72 T238 78 V100 H12Z" fill="#dfb38b" stroke="#98745c" strokeWidth="1.5"/>
            <rect x={broad?45:110} y="65" width={broad?160:30} height="12" rx="5" fill={broad?'#648d80':'#b9654d'}/>
            {[0,1,2,3].map(i=>{
              const x=broad?65+i*40:116+i*6;
              return <path key={i} d={`M${x} 33 v25 m-3 -5 3 5 3 -5`} stroke="#875c32" strokeWidth="2" fill="none"/>;
            })}
            <text x="125" y="22" textAnchor="middle">{broad?'Broad handle':'Thin handle'} · same force</text>
          </svg>
          <figcaption>{broad?'Larger area → less pressure':'Smaller area → more pressure'}</figcaption>
        </figure>)}
      </div>
    </div>
  </Scene>;
}
