import React, { useId } from 'react';
import { Playback, Scene, useTimeline } from './LabControls.jsx';

const bowl = 'M-94 -31 Q-84 22 -53 48 Q-26 59 0 59 Q25 59 53 48 Q84 22 94 -31Z';

function MilkBowl({ x, warm, setAmount }) {
  const clip = useId();
  const rim = warm ? '#9f744d' : '#537e89';
  const result = setAmount >= .9 ? 'Set curd' : setAmount > .16 ? 'Thickening' : 'Liquid milk';

  return <g transform={`translate(${x} 139)`}>
    <defs><clipPath id={clip}><path d={bowl}/></clipPath></defs>
    <rect x="-116" y="-118" width="232" height="191" rx="14" fill={warm ? '#f2e5cc' : '#e1eceb'}/>
    <text y="-91" textAnchor="middle" fontWeight="650">{warm ? 'Warm bowl' : 'Cool bowl'}</text>
    <ellipse cy="56" rx="88" ry="7" fill={warm ? '#dfd5bd' : '#cbdad9'}/>
    <path d={bowl} fill={warm ? '#ebd8b5' : '#c1d8d7'}/>
    <g clipPath={`url(#${clip})`}>
      <path d="M-115 9 Q-52 6 0 9 T115 9 V102 H-115Z" fill="#fffdf0" stroke="#bfaf99" strokeWidth="2" opacity={1-setAmount}/>
      <g opacity={setAmount}>
        <path d="M-84 9 Q-53 -1 -33 3 T0 3 T38 5 Q59 -2 84 9 V85 H-84Z" fill="#fff6d9" stroke="#b29b71" strokeWidth="2"/>
        <path d="M-54 20 q12 -4 21 1 M-12 17 q11 -4 21 0 M25 19 q11 3 22 -1 M-35 36 q8 -2 14 1 M16 32 q7 0 11 -3"
          fill="none" stroke="#d8c39a" strokeWidth="2.5" strokeLinecap="round"/>
      </g>
    </g>
    <g fill="none" stroke={rim} strokeWidth="3" strokeLinecap="round">
      <path d="M-94 -31 Q-84 22 -53 48 Q-26 59 0 59 Q25 59 53 48 Q84 22 94 -31"/>
      <path d="M-94 -31 Q0 -24 94 -31" strokeWidth="2"/>
      <path d="M-97 -31 h9 M88 -31 h9" strokeWidth="5"/>
    </g>
    <text y="91" textAnchor="middle">{result}</text>
  </g>;
}

export default function CurdFormation() {
  const timeline = useTimeline(7500);
  const { progress } = timeline;
  const setAmount = Math.max(0, Math.min(1, (progress-.24)/.6));
  const elapsed = Math.round(progress*8);
  const time = elapsed === 1 ? '1 hour' : `${elapsed} hours`;
  const note = setAmount >= .9 ? 'The warm bowl has set into curd. In the cool bowl, the change happens more slowly, so the milk is still liquid at this point.' :
    progress > .24 ? 'Bacteria in the starter, including Lactobacillus, turn milk sugar into lactic acid. As the milk becomes more acidic, its proteins form a soft set.' :
    'Both bowls start with milk and the same amount of curd starter. Compare what happens when one stays warm and the other stays cool.';

  return <Scene source="Activity 2.9 · pp. 21–22" title="Which bowl will set into curd?"
    prompt="Move time forward and compare how the milk changes in the warm and cool bowls."
    note={note}>
    <svg className="living-art" viewBox="0 0 580 249" role="img"
      aria-label={`Two bowls with the same curd starter, after ${time}. ${note}`}>
      <MilkBowl x={150} warm setAmount={setAmount}/>
      <MilkBowl x={430} setAmount={0}/>
    </svg>
    <Playback timeline={timeline} label="Illustrated time" valueText={time} playLabel="Watch the bowls"/>
  </Scene>;
}
