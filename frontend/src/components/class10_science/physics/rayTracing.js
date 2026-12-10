import { calculateMirrorImage } from './mirrorCalculations.js';

function normalize(vector) {
  const length = Math.hypot(vector.x, vector.y);
  return { x: vector.x / length, y: vector.y / length };
}

export function getMirrorSurfacePoint(mirrorType, focalLength, height) {
  const radius = 2 * focalLength;
  if (Math.abs(height) >= radius) throw new RangeError('Ray height must be inside the mirror aperture.');
  const centerX = mirrorType === 'concave' ? -radius : radius;
  const offsetX = Math.sqrt((radius * radius) - (height * height));
  return {
    x: mirrorType === 'concave' ? centerX + offsetX : centerX - offsetX,
    y: height,
  };
}

export function reflectDirection(direction, normal) {
  const incoming = normalize(direction);
  const surfaceNormal = normalize(normal);
  const dot = incoming.x * surfaceNormal.x + incoming.y * surfaceNormal.y;
  return normalize({
    x: incoming.x - (2 * dot * surfaceNormal.x),
    y: incoming.y - (2 * dot * surfaceNormal.y),
  });
}

export function getFocusAlignment({ incomingAngleDegrees, focalLength = 12, hitHeight = 3 }) {
  const point = getMirrorSurfacePoint('concave', focalLength, hitHeight);
  const center = { x: -2 * focalLength, y: 0 };
  const normal = normalize({ x: point.x - center.x, y: point.y });
  const radians = (incomingAngleDegrees * Math.PI) / 180;
  const direction = reflectDirection({ x: Math.cos(radians), y: Math.sin(radians) }, normal);
  if (direction.x >= 0) return { point, direction, focusError: Infinity, aligned: false };

  const focusX = -focalLength;
  const distanceToFocusPlane = (focusX - point.x) / direction.x;
  const yAtFocus = point.y + (distanceToFocusPlane * direction.y);
  return {
    point,
    direction,
    yAtFocus,
    focusError: Math.abs(yAtFocus),
    aligned: Math.abs(yAtFocus) <= focalLength * 0.045,
  };
}

function point(x, y) {
  return { x, y };
}

export function buildPrincipalRays({ mirrorType, objectDistance, focalLength, objectHeight }) {
  const result = calculateMirrorImage({ mirrorType, objectDistance, focalLength, objectHeight });
  const objectX = objectDistance === Infinity ? -5 * focalLength : result.objectDistanceSigned;
  const imageX = Number.isFinite(result.imageDistanceSigned)
    ? result.imageDistanceSigned
    : -5 * focalLength;
  const imageY = Number.isFinite(result.imageHeightSigned)
    ? result.imageHeightSigned
    : -4 * objectHeight;
  const object = point(objectX, objectHeight);
  const pole = point(0, objectHeight);
  const image = point(imageX, imageY);
  const focus = point(result.focalLength, 0);
  const realImage = result.nature === 'real';
  const convex = mirrorType === 'convex';

  const rayOne = {
    id: 'parallel-focus',
    label: 'Parallel to axis → through F',
    incident: [object, pole],
    reflected: convex
      ? [pole, point(-1.5 * focalLength, 2.5 * objectHeight)]
      : realImage ? [pole, focus, image] : [pole, focus],
    extension: convex
      ? [pole, focus, image]
      : realImage ? [] : [pole, image],
    color: '#f4b740',
  };

  const rayTwoHit = point(0, imageY);
  const rayTwo = {
    id: 'focus-parallel',
    label: 'Through F → parallel to axis',
    incident: [object, rayTwoHit],
    reflected: realImage
      ? [rayTwoHit, image]
      : [rayTwoHit, point(-1.45 * focalLength, rayTwoHit.y)],
    extension: realImage ? [] : [rayTwoHit, image],
    color: '#57c7d4',
  };

  const rays = [rayOne, rayTwo];
  if (convex || objectDistance >= 2 * focalLength) {
    const center = point(2 * result.focalLength, 0);
    const direction = normalize({ x: center.x - object.x, y: center.y - object.y });
    const radius = 2 * focalLength;
    const fromCenter = { x: object.x - center.x, y: object.y - center.y };
    const projection = fromCenter.x * direction.x + fromCenter.y * direction.y;
    const discriminant = Math.max(0, (projection * projection)
      - ((fromCenter.x * fromCenter.x) + (fromCenter.y * fromCenter.y) - (radius * radius)));
    const candidates = [-projection - Math.sqrt(discriminant), -projection + Math.sqrt(discriminant)]
      .filter((distance) => distance > 0)
      .sort((left, right) => left - right);
    const hit = candidates.length > 0
      ? point(object.x + direction.x * candidates[0], object.y + direction.y * candidates[0])
      : null;
    if (hit && Math.abs(hit.y) < focalLength * 1.65) {
      rays.push({
        id: 'center-retraces',
        label: 'Toward C → retraces its path',
        incident: [object, hit],
        reflected: [hit, object],
        extension: [],
        color: '#9b8cff',
      });
    }
  }

  return {
    result,
    object,
    image,
    focus,
    center: point(2 * result.focalLength, 0),
    rays,
  };
}
