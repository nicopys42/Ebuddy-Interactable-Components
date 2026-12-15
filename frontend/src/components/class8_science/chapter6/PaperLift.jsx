import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

function PaperSetup({ folded, onLift }) {
  const [pull,setPull] = useState(0);
  const travel = pull*(folded?.9:.22);
  const left = folded?90:22;
  const right = 280-left;
  const name = folded?'Folded':'Unfolded';
  return <figure className="paper-setup">
    <svg className="pressure-art pressure-drag-art" viewBox="0 0 280 318" role="group" aria-label={name+' chart paper. '+(pull ? folded?'The smaller sheet lifts more easily.':'The larger sheet resists the same upward pull.':'Drag the stick upwards.')}>
      <text x="140" y="25" textAnchor="middle" className="pressure-strong">{name} chart paper</text>
      <path d="M0 251 H280 V273 H0Z" fill="#d7bd99" stroke="#aa906c" strokeWidth="1.3"/>
      <g transform={`translate(0 ${-travel})`}>
        <path d="M106 242 Q109 214 140 213 Q171 214 174 242Z" fill="#eee9d9" stroke="#a7aaa0" strokeWidth="2"/>
        <path d={`M${left} 221 L${right-16} 213 L${right} 241 L${left+12} 246Z`} fill="#efe0b0" stroke="#b59b5d" strokeWidth="1.8"/>
        <path d="M101 247 Q140 257 179 247" fill="none" stroke="#f8f7ec" strokeWidth="5"/>
        {folded && <path d="M102 246 L190 241 M102 250 L190 245" stroke="#b59b5d" strokeWidth="2"/>}
        <ellipse cx="140" cy="225" rx="7" ry="3" fill="#a58c57"/>
        <path d="M140 225 V139" stroke="#927044" strokeWidth="7" strokeLinecap="round"/>
        <DragControl label={name+' paper stick'} min={0} max={100} value={pull} valueText={name+' sheet, upward pull '+pull+' percent'}
          fromPoint={p=>139-p.y} onChange={value => { setPull(value); if (value > 12) onLift(true); }} onDragEnd={()=>setPull(0)}>
          <rect x="122" y="123" width="36" height="29" rx="9" fill="#39746c"/>
          <path d="M140 145 v-15 m-5 5 5 -5 5 5" stroke="white" fill="none" strokeWidth="1.7"/>
          <rect x="114" y="114" width="52" height="48" fill="transparent"/>
        </DragControl>
      </g>
      {(folded?[112,140,168]:[38,72,106,140,174,208,242]).map(x=><path key={x}
        d={`M${x} ${183-travel} v21 m-4 -6 4 6 4 -6`} fill="none" stroke="#ad792e" strokeWidth="1.8"/>)}
      <text x="140" y="299" textAnchor="middle" className="pressure-small">{pull?folded?'Lifts easily':'Harder to lift':'Lift ↑'}</text>
    </svg>
  </figure>;
}

export default function PaperLift() {
  const [folded, setFolded] = useState(false);
  const [flat, setFlat] = useState(false);
  useObservation('paper', folded && flat, 'Try the same lift on both sticks.',
    'The larger sheet resists the sudden lift more strongly.');
  return <Scene source="Activity 6.3 · pp. 85–86" title="Which sheet is harder to lift?">
    <div className="pressure-columns"><PaperSetup folded onLift={setFolded}/><PaperSetup onLift={setFlat}/></div>
  </Scene>;
}
