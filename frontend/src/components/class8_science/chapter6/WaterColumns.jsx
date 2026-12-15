import React, { useId, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

function Column({ name, width, level, onChange }) {
  const clip = useId();
  const x = 140-width/2;
  const surface = 210-level*8;
  const bulge = 12+level*.85;
  const balloon = `M124 222 Q114 ${230+bulge} ${140-bulge} ${235+bulge} Q140 ${260+bulge*1.4} ${140+bulge} ${235+bulge} Q166 ${230+bulge} 156 222Z`;
  return <div className="pressure-column">
    <svg className="pressure-art pressure-drag-art" viewBox="0 0 280 307" role="group" aria-label={name+' pipe with '+level+' centimetres of water'}>
      <defs><clipPath id={clip}><path d={`M${x} 40 H${x+width} V210 L156 224 H124 L${x} 210Z`}/></clipPath></defs>
      <text x="140" y="24" textAnchor="middle" className="pressure-strong">{name} pipe</text>
      <path d={balloon} fill={level?'#b7cfba':'#e6d7b5'} stroke="#658a76" strokeWidth="2"/>
      <path d={`M${x} 40 V210 L124 224 H156 L${x+width} 210 V40`} fill="#eef4ed" stroke="#739697" strokeWidth="2.5"/>
      <g clipPath={`url(#${clip})`}>
        <rect x={x-1} y={surface} width={width+2} height={225-surface} fill="#a2ced8"/>
        {level>0 && <path d={`M${x} ${surface} h${width}`} stroke="#408a9f" strokeWidth="2"/>}
      </g>
      {[0,5,10,15,20].map(value=><g key={value} stroke="#839b97" fill="none">
        <path d={`M${x-13} ${210-8*value} h9`}/>
        <text x={x-18} y={214-8*value} textAnchor="end" className="pressure-small">{value}</text>
      </g>)}
      <text x={x-21} y="34" textAnchor="end" className="pressure-small">cm</text>
      <DragControl label={name+' water height'} min={0} max={20} value={level} valueText={level+' centimetres'}
        fromPoint={point=>(210-point.y)/8} onChange={onChange}>
        <rect x={x-5} y={surface-12} width={width+30} height="24" fill="transparent"/>
        <circle cx={x+width+8} cy={surface} r="10" fill="#286d70" stroke="#faf9e9" strokeWidth="2"/>
        <path d={`M${x+width+5} ${surface-3} l3 -3 3 3 M${x+width+5} ${surface+3} l3 3 3 -3`} stroke="white" fill="none" strokeWidth="1.4"/>
      </DragControl>
      <text x="140" y="299" textAnchor="middle" className="pressure-strong">Water height · {level} cm</text>
    </svg>
  </div>;
}

export default function WaterColumns() {
  const [narrow,setNarrow] = useState(10);
  const [broad,setBroad] = useState(10);
  useObservation('columns', narrow === 15 && broad === 15,
    'Make both water columns 15 cm tall. Compare the balloons.',
    'Equal water depths give equal bottom pressure in the two pipes.');
  const observation = narrow===broad
    ? (narrow ? 'Equal height → equal pressure' : 'Empty pipes')
    : 'Taller water column → greater pressure';
  return <Scene source="Activity 6.1 · pp. 83–84" title="Water exerts pressure downwards">
    <div className="pressure-columns">
      <Column name="Narrow" width={48} level={narrow} onChange={setNarrow}/>
      <Column name="Broad" width={100} level={broad} onChange={setBroad}/>
    </div>
    <p className="pressure-result" aria-live="polite">{observation}</p>
  </Scene>;
}
