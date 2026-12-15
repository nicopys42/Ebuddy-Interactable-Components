import React, { useState } from 'react';
import { Choices, DragControl, Experiment, Grip } from './OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const radians = degrees => degrees * Math.PI / 180;

function Ray({ x, y, endX, endY, colour, arrowAt = .55 }) {
  const dx = endX - x, dy = endY - y;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  return <g>
    <path d={`M${x} ${y} L${endX} ${endY}`} stroke={colour} strokeWidth="3" fill="none" />
    <path d="M-6 -4 L2 0 L-6 4" fill="none" stroke={colour} strokeWidth="2.8" strokeLinejoin="round"
      transform={`translate(${x + arrowAt * dx} ${y + arrowAt * dy}) rotate(${angle})`} />
  </g>;
}

function polar(angle, radius) {
  return { x: 310 + radius * Math.sin(radians(angle)), y: 220 - radius * Math.cos(radians(angle)) };
}

export function TorchTarget() {
  const [angle, setAngle] = useState(32);
  const [targetIndex, setTargetIndex] = useState(0);
  const targets = [56, 23, 74];
  const target = polar(targets[targetIndex], 181);
  const hit = Math.abs(angle - targets[targetIndex]) <= 3;
  useObservation('aim', hit,
    'Bounce the beam into the ring.',
    'The angle of reflection equals the angle of incidence.');
  const torch = polar(-angle, 161);
  const end = polar(angle, angle === 0 ? 161 : 200);
  const left = polar(-angle, 40), right = polar(angle, 40);
  return <Experiment source="Activity 10.4 · pp. 157–158" title="Can you bounce light onto the target?"
    prompt="Aim the reflected beam at the ring."
    observation={`Incidence ${angle}° · Reflection ${angle}°. ${angle === 0 ? 'Straight on! The beam returns along the same line.' : hit ? 'Target reached! Both angles are measured from the dashed normal.' : 'Measure from the dashed normal to each ray.'}`}>
    <svg className="optics-scene" viewBox="0 0 620 270" aria-label="A movable torch reflects a beam off a plane mirror">
      <path d="M310 18 V220" stroke="#738982" strokeWidth="1.8" strokeDasharray="5 5" />
      <text x="322" y="24" className="optics-label">Normal</text>
      <path d="M310 59 A161 161 0 0 0 151.4 192" fill="none" stroke="#b6c9bf" strokeWidth="2" strokeDasharray="4 7" />
      <rect x="92" y="220" width="436" height="9" rx="3" fill="#87acaa" />
      <path d="M92 220 H528" stroke="#345c62" strokeWidth="3" />
      <text x="310" y="251" className="optics-label" textAnchor="middle">Plane mirror</text>
      <g transform={`translate(${target.x} ${target.y})`}><circle r="13" fill={hit ? '#f8cd65' : '#fff8df'} stroke="#967034" strokeWidth="2"/><circle r="6" fill="none" stroke="#967034"/><circle r="2" fill="#967034"/></g>
      <Ray x={310} y={220} endX={end.x} endY={end.y} colour="#257e77" arrowAt={.65} />
      <Ray x={torch.x} y={torch.y} endX={310} endY={220} colour="#bc6726" arrowAt={.6} />
      {angle === 0 && <path d="M310 95 V81 m-5 7 5 -7 5 7" fill="none" stroke="#257e77" strokeWidth="3" />}
      <path d={`M${left.x} ${left.y} A40 40 0 0 1 310 180`} fill="none" stroke="#bc6726" strokeWidth="2"/>
      <path d={`M310 180 A40 40 0 0 1 ${right.x} ${right.y}`} fill="none" stroke="#257e77" strokeWidth="2"/>
      {angle >= 18 && [-1, 1].map(side => {
        const label = polar(side * angle / 2, 80);
        return <text key={side} x={label.x} y={label.y} textAnchor="middle" fill={side < 0 ? '#884519' : '#1c6860'}>{angle}°</text>;
      })}
      <DragControl label="Torch angle from normal" min={0} max={80} value={angle} valueText={angle + ' degrees'} onChange={setAngle}
        fromPoint={p => Math.atan2(310 - p.x, 220 - p.y) * 180 / Math.PI}>
        <g transform={`translate(${torch.x} ${torch.y}) rotate(${90 - angle})`}>
          <rect x="-44" y="-22" width="58" height="44" rx="5" fill="transparent"/>
          <rect x="-40" y="-9" width="34" height="18" rx="6" fill="#305d59"/>
          <path d="M-13 -9 L0 -15 H6 V15 H0 L-13 9Z" fill="#36736e" />
          <path d="M5 -13 V13" stroke="#ffcc69" strokeWidth="4"/><path d="M-30 -4 H-20" stroke="#b0cec1" strokeWidth="3"/>
        </g>
      </DragControl>
    </svg>
    <button type="button" className="optics-target" onClick={() => setTargetIndex((targetIndex + 1) % targets.length)}>Move the target</button>
  </Experiment>;
}

const beamOffsets = [-36, 0, 36];
const initialMirrorX = 427;
const initialTilt = 0;
const sourceX = 53, benchY = 130;
const mirrorRadius = 288, halfHeight = 78;
const rimInset = mirrorRadius - Math.sqrt(mirrorRadius ** 2 - halfHeight ** 2);

// Intersect a fixed incident ray with the rotated mirror, then reflect about its local normal.
function reflectedBeam(startY, mirrorX, tilt, curvature) {
  const dx = 1, dy = .085;
  let nx = Math.cos(radians(tilt)), ny = Math.sin(radians(tilt));
  let travel;
  if (curvature === 0) {
    travel = ((mirrorX - sourceX) * nx + (benchY - startY) * ny) / (dx * nx + dy * ny);
  } else {
    const circleX = mirrorX - curvature * mirrorRadius * nx;
    const circleY = benchY - curvature * mirrorRadius * ny;
    const ox = sourceX - circleX, oy = startY - circleY;
    const a = dx * dx + dy * dy;
    const b = ox * dx + oy * dy;
    const c = ox * ox + oy * oy - mirrorRadius ** 2;
    travel = (-b + curvature * Math.sqrt(b * b - a * c)) / a;
    nx = (ox + travel * dx) / mirrorRadius;
    ny = (oy + travel * dy) / mirrorRadius;
  }
  const x = sourceX + travel * dx, y = startY + travel * dy;
  const projection = dx * nx + dy * ny;
  const rx = dx - 2 * projection * nx, ry = dy - 2 * projection * ny;
  const toSide = ((rx < 0 ? 40 : 590) - x) / rx;
  const toEdge = ry === 0 ? Infinity : ((ry < 0 ? 12 : 212) - y) / ry;
  const span = Math.min(toSide, toEdge);
  return { x, y, endX: x + span * rx, endY: y + span * ry };
}

export function MirrorBeams() {
  const options = ['Plane mirror', 'Concave mirror', 'Convex mirror'];
  const [type, setType] = useState(options[0]);
  const [mirrorX, setMirrorX] = useState(initialMirrorX);
  const [tilt, setTilt] = useState(initialTilt);
  function resetMirror() {
    setMirrorX(initialMirrorX);
    setTilt(initialTilt);
  }
  const curvature = { 'Plane mirror': 0, 'Concave mirror': 1, 'Convex mirror': -1 }[type];
  useObservation('reflect', curvature === 1 && Math.abs(tilt) >= 5,
    'Tilt the concave mirror. Follow the three reflected rays.',
    'A concave mirror can bring parallel rays together after reflection.');
  const rim = -curvature * rimInset;
  const shape = curvature === 0 ? 'M0 -78 V78' :
    `M${rim} -78 A${mirrorRadius} ${mirrorRadius} 0 0 ${curvature > 0 ? 1 : 0} ${rim} 78`;
  const transform = `translate(${mirrorX} ${benchY}) rotate(${tilt})`;
  const behaviour = curvature === 0 ? 'stay parallel' : curvature > 0 ? 'come together' : 'spread apart';
  return <Experiment title="Where do the beams go after the bounce?" source="Activity 10.6 · p. 160"
    prompt="Handle → slide. Round knob → rotate."
    observation={`${type} · The reflected beams ${behaviour} as you move the mirror.`}>
    <Choices label="Mirror on the bench" options={options} selected={type} onChange={setType} />
    <div className="optics-mirror-bench">
    <svg className="optics-scene optics-night" viewBox="0 0 620 237" aria-label="Three parallel light rays shine on a movable mirror">
      <path d="M40 130 H590" stroke="#68848a" strokeDasharray="4 8" />
      <rect x="32" y="51" width="21" height="95" rx="6" fill="#3b5259" stroke="#758b8f" />
      <path d={`M${mirrorX} 130 v93`} stroke="#638282" strokeWidth="3" />
      {beamOffsets.map(offset => {
        const startY = 98 + offset;
        const hit = reflectedBeam(startY, mirrorX, tilt, curvature);
        return <g key={offset}>
          <circle cx={sourceX} cy={startY} r="5" fill="#ffbc64" />
          <Ray x={sourceX} y={startY} endX={hit.x} endY={hit.y} colour="#f5b158" />
          <Ray {...hit} colour="#7fe1d2" arrowAt={.32} />
        </g>;
      })}
      <path d="M270 223 H512" stroke="#607b80" strokeWidth="2" strokeLinecap="round" />
      <DragControl label="Mirror position" min={270} max={512} value={mirrorX} fromPoint={p => p.x} onChange={setMirrorX}>
        <g transform={transform}>
          <path d={shape} stroke="transparent" strokeWidth="36" fill="none" />
          <path d={shape} transform="translate(4 0)" stroke="#627a82" strokeWidth="8" fill="none" />
          <path d={shape} stroke="#d7eced" strokeWidth="4" fill="none" />
        </g>
        <Grip x={mirrorX} y={223} />
      </DragControl>
      <DragControl label="Mirror tilt" min={-18} max={18} value={tilt} valueText={tilt + ' degrees'} onChange={setTilt}
        fromPoint={p => Math.atan2(p.x - mirrorX, benchY - p.y) * 180 / Math.PI}>
        <g transform={transform}><g transform={`translate(${rim} -78)`}>
          <circle r="19" fill="transparent" /><circle r="10" fill="#305d59" stroke="#d4f1df" strokeWidth="2" />
          <path d="M-5 3 a6 6 0 0 1 9 -6 m-1 -3 2 4 -5 1" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        </g></g>
      </DragControl>
    </svg>
    <div className="optics-mirror-footer">
      <span>Incoming light</span>
      <button type="button" onClick={resetMirror} title="Restore the starting position and angle">Reset mirror</button>
      <span>Reflected light</span>
    </div>
    </div>
  </Experiment>;
}

export function LensBeams() {
  const options = ['Flat glass', 'Convex lens', 'Concave lens'];
  const [type, setType] = useState(options[0]);
  const flat = type === options[0], converging = type === options[1];
  const [centerX, setCenterX] = useState(278);
  const focalLength = 140;
  useObservation('refract', converging && Math.abs(centerX - 278) > 15,
    'Slide the convex lens. Where do the three rays meet?',
    'The crossing stays one focal length from the convex lens.');
  const lensShape = flat ? 'M-6 52 H6 V208 H-6Z' : converging ? 'M0 52 Q-34 130 0 208 Q34 130 0 52Z' : 'M-21 52 H21 Q-4 130 21 208 H-21 Q4 130 -21 52Z';
  const behaviour = flat ? 'stay parallel' : converging ? 'come together and cross' : 'spread apart';
  return <Experiment title="Where do the beams go after the glass?" source="Activity 10.10 · p. 164"
    observation={`${type} · The beams pass through and ${behaviour}.`}>
    <Choices label="Glass on the bench" options={options} selected={type} onChange={setType} />
    <svg className="optics-scene optics-night" viewBox="0 0 620 265" aria-label={`Movable ${type.toLowerCase()}: the outgoing rays ${behaviour}`}>
      <path d="M40 130 H590" stroke="#68848a" strokeWidth="1" strokeDasharray="4 8"/>
      {!flat && [-2, -1, 1, 2].map(multiple => {
        const x = centerX + multiple * focalLength;
        if (x < 22 || x > 598) return null;
        return <g key={multiple} pointerEvents="none">
          <path d={`M${x} 127 v16`} stroke="#d4e6d9"/>
          <text x={x} y="163" fill="#d4e6d9" textAnchor="middle">{Math.abs(multiple) === 1 ? 'F' : '2F'}</text>
        </g>;
      })}
      <path d="M122 222 H394" stroke="#607b80" strokeWidth="2" strokeLinecap="round" />
      <DragControl label={`${type} position`} min={122} max={394} value={centerX} fromPoint={p => p.x} onChange={setCenterX}>
        <g transform={`translate(${centerX} 0)`}>
          <rect x="-24" y="48" width="48" height="184" fill="transparent" />
          <path d="M0 208 v14" stroke="#8bb5ad" strokeWidth="3" />
          <path d={lensShape} fill="#46818a" stroke="#abd9da" strokeWidth="3"/>
          <Grip x={0} y={222} />
        </g>
      </DragControl>
      {beamOffsets.map(offset => {
        const y = benchY + offset;
        const slope = flat ? 0 : (converging ? -offset : offset) / focalLength;
        const endY = Math.max(20, Math.min(216, y + (564 - centerX) * slope));
        const endX = slope === 0 ? 564 : centerX + (endY - y) / slope;
        return <g key={offset} pointerEvents="none">
          <circle cx={sourceX} cy={y} r="5" fill="#ffbc64" />
          <Ray x={sourceX} y={y} endX={centerX} endY={y} colour="#f5b158"/>
          <Ray x={centerX} y={y} endX={endX} endY={endY} colour="#7fe1d2" arrowAt={.32}/>
          {!flat && !converging && offset !== 0 && <path d={`M${centerX} ${y} l${-focalLength} ${-offset}`} stroke="#7fe1d2" fill="none" strokeDasharray="3 5" opacity=".65"/>}
        </g>;
      })}
      <text x="38" y="245" fill="#f5b158">Incoming light</text>
      <text x="577" y="245" textAnchor="end" fill="#7fe1d2">Transmitted light</text>
    </svg>
  </Experiment>;
}
