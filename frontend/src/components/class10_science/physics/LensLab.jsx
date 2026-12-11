import React, { useMemo, useState } from 'react';
import { calculateLensImage } from './opticsCalculations.js';
import './OpticsLabs.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';

export default function LensLab({ topicId, onSimulationActivity }) {
  const [lensType, setLensType] = useState('convex');
  const [objectDistance, setObjectDistance] = useState(60);
  const [focalLength, setFocalLength] = useState(30);
  const result = useMemo(() => calculateLensImage({ lensType, objectDistance, focalLength }), [lensType, objectDistance, focalLength]);
  const center = 420;
  const scale = Math.min(2.2, 210 / Math.max(objectDistance, Math.abs(result.imageDistance), focalLength, 1));
  const lensY = 205;
  const objectX = center - objectDistance * scale;
  const imageX = Number.isFinite(result.imageDistance) ? center + result.imageDistance * scale : 800;
  const objectHeight = 75;
  const imageHeight = Number.isFinite(result.magnification) ? Math.max(15, Math.min(130, objectHeight * Math.abs(result.magnification))) : 130;
  const objectTop = lensY - objectHeight;
  const imageTop = result.orientation === 'inverted' ? lensY + imageHeight : lensY - imageHeight;
  const realImage = result.nature === 'real';
  const rayEndX = 790;
  const rayOneEndY = realImage || result.atInfinity
    ? imageTop
    : imageTop + (rayEndX - imageX) * (objectTop - imageTop) / Math.max(1, center - imageX);
  const rayTwoSlope = (lensY - objectTop) / Math.max(1, center - objectX);
  const rayTwoEndY = lensY + rayTwoSlope * (rayEndX - center);
  const reciprocalImage = (1 / result.focalLength) + (1 / result.objectDistanceSigned);
  const calculation = result.atInfinity
    ? `1/v = 1/f + 1/u = ${(1/result.focalLength).toFixed(4)} + ${(1/result.objectDistanceSigned).toFixed(4)} ≈ 0, so v is at infinity.`
    : `1/v = 1/f + 1/u = ${(1/result.focalLength).toFixed(4)} + ${(1/result.objectDistanceSigned).toFixed(4)} = ${reciprocalImage.toFixed(4)} cm⁻¹; v = ${result.imageDistance.toFixed(1)} cm.`;
  const fpx = focalLength * scale;
  const lensPath = lensType === 'convex' ? `M ${center-10} 65 Q ${center+12} ${lensY} ${center-10} 345 Q ${center+10} ${lensY} ${center-10} 65` : `M ${center+10} 65 Q ${center-12} ${lensY} ${center+10} 345 Q ${center-10} ${lensY} ${center+10} 65`;
  return <section className="optics-lab" aria-label="Lens image formation simulation">
    <div className="optics-lab-heading"><div><span className="optics-eyebrow">LENSES · INTERACTIVE MODEL</span><h2>Image formation by a lens</h2><p>Move the object and compare the ray diagram with the lens formula result.</p></div><span className="optics-formula">1/f = 1/v − 1/u</span></div>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`${lensType} lens, object distance ${objectDistance} centimetres, ${result.nature} image ${Number.isFinite(result.imageDistance) ? `${Math.abs(result.imageDistance).toFixed(1)} centimetres from the lens` : 'at infinity'}`}>
      <defs><marker id="lens-arrow-object" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#ffc96f"/></marker><marker id="lens-arrow-image" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#62edee"/></marker></defs>
      <rect width="840" height="410" rx="18" fill="#111b37"/><line x1="45" y1={lensY} x2="795" y2={lensY} stroke="#c8cbe0" strokeWidth="1.5"/><path d={lensPath} fill="#5acdf3" fillOpacity=".3" stroke="#8ce8ff" strokeWidth="3"/><text x={center} y="380" textAnchor="middle" className="lab-label">{lensType.toUpperCase()} LENS</text>
      {[-2,-1,1,2].map((multiple,i)=><g key={multiple}><line x1={center+multiple*fpx} y1={lensY-9} x2={center+multiple*fpx} y2={lensY+9} stroke="#d6c6ff"/><text x={center+multiple*fpx} y={lensY+29} textAnchor="middle" className="lab-label muted">{multiple<0?'F':'F′'}{Math.abs(multiple)>1?'₂':''}</text></g>)}
      <line x1={objectX} y1={lensY} x2={objectX} y2={objectTop} className="lab-object" markerEnd="url(#lens-arrow-object)"/><text x={objectX} y={objectTop-12} textAnchor="middle" className="lab-label">Object</text>
      <line x1={imageX} y1={lensY} x2={imageX} y2={imageTop} className={`lab-image ${result.nature==='virtual'?'virtual':''}`} markerEnd="url(#lens-arrow-image)"/><text x={imageX} y={Math.min(380,Math.max(40,imageTop-12))} textAnchor="middle" className="lab-label">{result.atInfinity?'Image at ∞':'Image'}</text>
      <line x1={objectX} y1={objectTop} x2={center} y2={objectTop} className="lab-ray lens-ray-a"/>
      {realImage ? <line x1={center} y1={objectTop} x2={imageX} y2={imageTop} className="lab-ray lens-ray-a" /> : <><line x1={center} y1={objectTop} x2={rayEndX} y2={rayOneEndY} className="lab-ray lens-ray-a"/><line x1={imageX} y1={imageTop} x2={center} y2={objectTop} className="lab-ray lens-extension"/></>}
      <line x1={objectX} y1={objectTop} x2={center} y2={lensY} className="lab-ray lens-ray-b"/>
      {realImage ? <line x1={center} y1={lensY} x2={imageX} y2={imageTop} className="lab-ray lens-ray-b" /> : <><line x1={center} y1={lensY} x2={rayEndX} y2={rayTwoEndY} className="lab-ray lens-ray-b"/><line x1={imageX} y1={imageTop} x2={center} y2={lensY} className="lab-ray lens-extension"/></>}
      <circle cx={center-fpx} cy={lensY} r="4" fill="#f2b4ff"/><circle cx={center+fpx} cy={lensY} r="4" fill="#f2b4ff"/>
      {result.nature==='virtual'&&<text x="420" y="35" textAnchor="middle" className="lab-label muted">Dashed image and rays indicate virtual extensions</text>}
    </svg></div>
    <div className="optics-controls"><label>Lens type<select value={lensType} onChange={e=>setLensType(e.target.value)}><option value="convex">Convex (converging)</option><option value="concave">Concave (diverging)</option></select></label><label>Object distance <output>{objectDistance} cm</output><input type="range" min="20" max="100" value={objectDistance} onChange={e=>setObjectDistance(Number(e.target.value))}/></label><label>Focal length <output>{focalLength} cm</output><input type="range" min="15" max="60" value={focalLength} onChange={e=>setFocalLength(Number(e.target.value))}/></label></div>
    <div className="optics-results"><div><span>Image distance v</span><strong>{Number.isFinite(result.imageDistance)?`${result.imageDistance.toFixed(1)} cm`:'∞'}</strong></div><div><span>Image nature</span><strong>{result.nature}</strong></div><div><span>Orientation / size</span><strong>{result.orientation} · {result.size}</strong></div><div><span>Magnification m</span><strong>{Number.isFinite(result.magnification)?result.magnification.toFixed(2):'∞'}</strong></div>{topicId==='power-of-a-lens'&&<div><span>Lens power P = 1/f (metres)</span><strong>{(100/result.focalLength).toFixed(2)} D</strong></div>}</div>
    <p className="optics-explanation">New Cartesian convention: u = {result.objectDistanceSigned} cm and f = {result.focalLength} cm. {calculation} Magnification m = v/u = {Number.isFinite(result.magnification)?result.magnification.toFixed(2):'∞'}. The image is {result.nature}, {result.orientation}, and {result.size}.</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="For a convex lens, what happens when the object is at 2F?" choices={[{value:'real-inverted-same',label:'A real, inverted image of the same size at 2F'},{value:'virtual-erect-large',label:'A virtual, erect, enlarged image'},{value:'no-image',label:'No image is formed'}]} answer="real-inverted-same" explanation="An object at twice the focal length forms an equal-sized, inverted real image at twice the focal length on the other side." />
  </section>;
}
