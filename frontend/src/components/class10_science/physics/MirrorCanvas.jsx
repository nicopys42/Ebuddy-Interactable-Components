import React, { useRef } from 'react';
import { buildPrincipalRays } from './rayTracing.js';

const WIDTH = 900;
const HEIGHT = 440;
const POLE_X = 650;
const AXIS_Y = 220;

function pointToScreen(point, scale) {
  return { x: POLE_X + point.x * scale, y: AXIS_Y - point.y * scale };
}

function pathFromPoints(points, scale) {
  return points.map((point, index) => {
    const screen = pointToScreen(point, scale);
    return `${index === 0 ? 'M' : 'L'} ${screen.x} ${screen.y}`;
  }).join(' ');
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

export default function MirrorCanvas({
  mirrorType,
  objectDistance,
  focalLength,
  objectHeight,
  image,
  showAxis,
  showFocus,
  showCenter,
  showRays,
  showImage = true,
  draggable = true,
  onObjectDistanceChange,
}) {
  const svgRef = useRef(null);
  const dragging = useRef(false);
  const scale = 108 / focalLength;
  const rayDiagram = buildPrincipalRays({ mirrorType, objectDistance, focalLength, objectHeight });
  const objectX = objectDistance === Infinity
    ? 72
    : POLE_X - objectDistance * scale;
  const objectTop = AXIS_Y - objectHeight * scale;
  const imageX = image.isAtInfinity
    ? 72
    : POLE_X + clamp(image.imageDistanceSigned * scale, -570, 210);
  const imageHeight = Number.isFinite(image.imageHeightSigned)
    ? clamp(image.imageHeightSigned * scale, -142, 142)
    : 142;
  const imageTop = AXIS_Y - imageHeight;
  const focusX = POLE_X + image.focalLength * scale;
  const centerX = POLE_X + (2 * image.focalLength * scale);
  const concave = mirrorType === 'concave';
  const mirrorPath = concave
    ? `M ${POLE_X - 32} 68 Q ${POLE_X + 32} ${AXIS_Y} ${POLE_X - 32} 372`
    : `M ${POLE_X + 32} 68 Q ${POLE_X - 32} ${AXIS_Y} ${POLE_X + 32} 372`;

  function getDistanceFromPointer(event) {
    const bounds = svgRef.current.getBoundingClientRect();
    const pointerX = ((event.clientX - bounds.left) / bounds.width) * WIDTH;
    return clamp((POLE_X - pointerX) / scale, focalLength * 0.22, focalLength * 5);
  }

  function startDragging(event) {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    onObjectDistanceChange(getDistanceFromPointer(event));
  }

  function moveObject(event) {
    if (dragging.current) onObjectDistanceChange(getDistanceFromPointer(event));
  }

  return (
    <div className="mirror-canvas-wrap">
      <svg
        ref={svgRef}
        className="mirror-canvas"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${mirrorType} spherical mirror. Object distance ${objectDistance === Infinity ? 'infinity' : `${objectDistance.toFixed(1)} centimetres`}. Image is ${image.orientation} and ${image.nature}.`}
        onPointerMove={moveObject}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        <defs>
          <marker id="ray-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f4b740" />
          </marker>
          <marker id="ray-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#57c7d4" />
          </marker>
          <marker id="ray-arrow-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#9b8cff" />
          </marker>
          <clipPath id="mirror-lab-clip">
            <rect x="22" y="34" width="856" height="354" />
          </clipPath>
        </defs>

        <g clipPath="url(#mirror-lab-clip)">
          {showAxis && <line x1="42" y1={AXIS_Y} x2="858" y2={AXIS_Y} className="mirror-axis" />}

          {showRays && rayDiagram.rays.map((ray) => (
            <g key={ray.id}>
              <path d={pathFromPoints(ray.incident, scale)} className="mirror-ray" stroke={ray.color} markerEnd={`url(#ray-arrow-${ray.id === 'center-retraces' ? 'violet' : ray.id === 'focus-parallel' ? 'cyan' : 'amber'})`} />
              {ray.reflected.length > 1 && (
                <path d={pathFromPoints(ray.reflected, scale)} className="mirror-ray" stroke={ray.color} markerEnd={`url(#ray-arrow-${ray.id === 'center-retraces' ? 'violet' : ray.id === 'focus-parallel' ? 'cyan' : 'amber'})`} />
              )}
              {ray.extension.length > 1 && (
                <path d={pathFromPoints(ray.extension, scale)} className="mirror-ray mirror-ray-virtual" stroke={ray.color} />
              )}
            </g>
          ))}

          <path d={mirrorPath} className={`spherical-mirror-surface ${concave ? 'concave' : 'convex'}`} />
          <line x1={concave ? POLE_X - 32 : POLE_X + 32} y1="70" x2={concave ? POLE_X - 32 : POLE_X + 32} y2="370" className="mirror-backing" />
          <circle cx={POLE_X} cy={AXIS_Y} r="5" className="mirror-point-pole" />
          <text x={POLE_X + 8} y={AXIS_Y + 20} className="mirror-point-label">P</text>

          {showFocus && (
            <g>
              <circle cx={focusX} cy={AXIS_Y} r="5" className="mirror-point-focus" />
              <text x={focusX - 4} y={AXIS_Y + 22} className="mirror-point-label">F</text>
            </g>
          )}
          {showCenter && (
            <g>
              <circle cx={centerX} cy={AXIS_Y} r="5" className="mirror-point-center" />
              <text x={centerX - 5} y={AXIS_Y + 22} className="mirror-point-label">C</text>
            </g>
          )}

          {showCenter && (
            <g className="mirror-measurement">
              <line x1={Math.min(POLE_X, centerX)} y1="396" x2={Math.max(POLE_X, centerX)} y2="396" />
              <line x1={Math.min(POLE_X, centerX)} y1="388" x2={Math.min(POLE_X, centerX)} y2="403" />
              <line x1={Math.max(POLE_X, centerX)} y1="388" x2={Math.max(POLE_X, centerX)} y2="403" />
              <text x={(POLE_X + centerX) / 2} y="416" textAnchor="middle">R = 2f</text>
            </g>
          )}

          <g
            className="mirror-object"
            onPointerDown={draggable ? startDragging : undefined}
            onKeyDown={draggable ? (event) => {
              if (event.key === 'ArrowLeft') onObjectDistanceChange(clamp((objectDistance === Infinity ? focalLength * 5 : objectDistance) + focalLength * 0.1, focalLength * 0.22, focalLength * 5));
              if (event.key === 'ArrowRight') onObjectDistanceChange(clamp((objectDistance === Infinity ? focalLength * 5 : objectDistance) - focalLength * 0.1, focalLength * 0.22, focalLength * 5));
            } : undefined}
            style={{ touchAction: 'none' }}
            role="slider"
            tabIndex={draggable ? 0 : undefined}
            aria-label="Drag object along the principal axis"
            aria-valuemin={focalLength * 0.22}
            aria-valuemax={focalLength * 5}
            aria-valuenow={objectDistance === Infinity ? focalLength * 5 : objectDistance}
            aria-valuetext={objectDistance === Infinity ? 'Object at infinity' : `${objectDistance.toFixed(1)} centimetres from the pole`}
          >
            <line x1={objectX} y1={AXIS_Y} x2={objectX} y2={objectTop} className="mirror-object-shaft" />
            <path d={`M ${objectX - 8} ${objectTop + 11} L ${objectX} ${objectTop} L ${objectX + 8} ${objectTop + 11}`} className="mirror-object-head" />
            <circle cx={objectX} cy={objectTop} r="11" className="mirror-object-hit-area" />
            <text x={objectX - 8} y={objectTop - 13} className="mirror-object-label">O</text>
          </g>

          {showImage && Number.isFinite(image.imageDistanceSigned) && (
            <g className={`mirror-image ${image.nature === 'virtual' ? 'virtual' : ''}`}>
              <line x1={imageX} y1={AXIS_Y} x2={imageX} y2={imageTop} />
              <path d={`M ${imageX - 7} ${imageTop + (imageHeight < 0 ? -10 : 10)} L ${imageX} ${imageTop} L ${imageX + 7} ${imageTop + (imageHeight < 0 ? -10 : 10)}`} />
              <text x={imageX + 9} y={imageTop - 8}>I</text>
            </g>
          )}
          {image.isAtInfinity && <text x="54" y="96" className="infinity-label">Image at infinity</text>}
          {objectDistance === Infinity && <text x="40" y="350" className="infinity-label">Object at infinity</text>}
        </g>

        <text x="44" y="28" className="mirror-canvas-caption">PRINCIPAL AXIS · {concave ? 'CONCAVE' : 'CONVEX'} MIRROR</text>
        {image.imageHeightSigned !== 0 && Math.abs(image.imageHeightSigned * scale) > 142 && (
          <text x="44" y="424" className="mirror-scale-note">Image arrow is visually capped; numeric image size is exact.</text>
        )}
      </svg>
      <div className="mirror-ray-legend">
        {showRays && rayDiagram.rays.map((ray) => (
          <span key={ray.id}><i style={{ background: ray.color }} />{ray.label}</span>
        ))}
        {showRays && <span className="virtual-legend">Dashed line = backward extension</span>}
      </div>
    </div>
  );
}
