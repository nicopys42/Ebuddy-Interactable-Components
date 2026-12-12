import React, { useMemo, useState } from 'react';
import { calculateGlassSlab } from './opticsCalculations.js';
import './OpticsLabs.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';

export default function GlassSlabLab({ topicId, onSimulationActivity }) {
  const [angle, setAngle] = useState(45);
  const [index, setIndex] = useState(1.5);
  const [thickness, setThickness] = useState(80);
  const result = useMemo(() => calculateGlassSlab({ incidentAngle: angle, slabIndex: index, thickness }), [angle, index, thickness]);
  const center = 420;
  const top = 105;
  const bottom = 320;
  const r = result.refractedAngle * Math.PI / 180;
  const i = angle * Math.PI / 180;
  const slabWidth = 450;
  const entryX = center - Math.tan(i) * 70;
  const innerExitX = entryX + Math.tan(r) * (bottom - top);
  const shift = result.lateralDisplacement * .55;
  const exitX = innerExitX + shift;
  const endX = exitX + Math.tan(i) * 120;
  return <section className="optics-lab" aria-label="Glass slab refraction simulation">
    <div className="optics-lab-heading"><div><span className="optics-eyebrow">REFRACTION · INTERACTIVE MODEL</span><h2>Through a rectangular glass slab</h2><p>Trace how the ray bends at both parallel faces and emerges parallel to its original direction.</p></div><span className="optics-formula">n₁ sin i = n₂ sin r</span></div>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Incident angle ${angle} degrees, refracted angle ${result.refractedAngle.toFixed(1)} degrees, lateral shift ${result.lateralDisplacement.toFixed(1)} millimetres`}>
      <defs><linearGradient id="slab-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#49caff" stopOpacity=".18"/><stop offset=".5" stopColor="#397aff" stopOpacity=".36"/><stop offset="1" stopColor="#8deaff" stopOpacity=".16"/></linearGradient><marker id="slab-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#ffcf70"/></marker><marker id="slab-arrow-in" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#57f1f1"/></marker></defs>
      <rect width="840" height="410" rx="18" fill="#111b37"/><rect x="195" y={top} width={slabWidth} height={bottom-top} fill="url(#slab-glass)" stroke="#86dfff" strokeWidth="2"/><text x="420" y="138" textAnchor="middle" className="lab-label">GLASS · n = {index.toFixed(2)}</text><text x="420" y="76" textAnchor="middle" className="lab-label muted">AIR · n ≈ 1.00</text><text x="420" y="370" textAnchor="middle" className="lab-label muted">AIR · n ≈ 1.00</text>
      <line x1={entryX} y1={top-48} x2={entryX} y2={top+48} stroke="#65717a" strokeDasharray="6 5"/><line x1={innerExitX} y1={bottom-48} x2={innerExitX} y2={bottom+48} stroke="#65717a" strokeDasharray="6 5"/>
      <text x={entryX+6} y={top-30} className="lab-label muted">normal</text><text x={innerExitX+6} y={bottom+43} className="lab-label muted">normal</text>
      <line x1={entryX-125} y1="35" x2={entryX} y2={top} className="lab-ray incident" markerEnd="url(#slab-arrow)"/><line x1={entryX} y1={top} x2={innerExitX} y2={bottom} className="lab-ray refracted" markerEnd="url(#slab-arrow-in)"/><line x1={innerExitX} y1={bottom} x2={endX} y2="385" className="lab-ray emergent" markerEnd="url(#slab-arrow)"/>
      <text x={entryX+10} y={top+62} className="lab-angle">i = {angle}°</text><text x={entryX+18} y="190" className="lab-angle">r = {result.refractedAngle.toFixed(1)}°</text><text x={exitX+8} y={bottom-22} className="lab-angle">e = {result.emergentAngle.toFixed(1)}°</text>
      <line x1={innerExitX} y1={bottom+30} x2={exitX} y2={bottom+30} stroke="#f3a5ff" strokeWidth="2"/><line x1={innerExitX} y1={bottom+22} x2={innerExitX} y2={bottom+38} stroke="#f3a5ff"/><line x1={exitX} y1={bottom+22} x2={exitX} y2={bottom+38} stroke="#f3a5ff"/><text x={(innerExitX+exitX)/2} y={bottom+53} textAnchor="middle" className="lab-angle pink">sideways shift d</text>
      <line x1={entryX-125} y1="35" x2={entryX-125+shift} y2="385" stroke="#ffd16c" strokeDasharray="5 6" opacity=".35"/>
    </svg></div>
    <div className="optics-controls"><label>Incident angle <output>{angle}°</output><input type="range" min="5" max="70" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label><label>Glass refractive index <output>{index.toFixed(2)}</output><input type="range" min="1.2" max="1.8" step="0.01" value={index} onChange={e=>setIndex(Number(e.target.value))}/></label><label>Slab thickness <output>{thickness} mm</output><input type="range" min="40" max="120" value={thickness} onChange={e=>setThickness(Number(e.target.value))}/></label></div>
    <div className="optics-results"><div><span>Angle inside glass</span><strong>{result.refractedAngle.toFixed(1)}°</strong></div><div><span>Emergent angle</span><strong>{result.emergentAngle.toFixed(1)}°</strong></div><div><span>Lateral displacement</span><strong>{result.lateralDisplacement.toFixed(1)} mm</strong></div></div>
    <p className="optics-explanation">At the second parallel face, the ray bends away from the normal by the same amount it bent towards the normal at entry. It emerges parallel to the incident ray, with a lateral displacement.</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="After a ray leaves a parallel-sided glass slab, how is it directed?" choices={[{value:'parallel',label:'Parallel to the incident ray'},{value:'perpendicular',label:'At right angles to the incident ray'},{value:'same-path',label:'Back along the incident path'}]} answer="parallel" explanation="The two faces are parallel, so the emergent ray is parallel to the incident ray but shifted sideways." />
  </section>;
}
