const EPSILON = 1e-9;

function near(left, right) {
  return Math.abs(left - right) <= EPSILON * Math.max(1, Math.abs(left), Math.abs(right));
}

export function classifyObjectRegion(mirrorType, objectDistance, focalLength) {
  if (objectDistance === Infinity) return 'At infinity';
  if (mirrorType === 'convex') {
    return objectDistance >= focalLength * 3 ? 'Far from the mirror' : 'In front of the mirror';
  }
  if (near(objectDistance, focalLength)) return 'At F';
  if (near(objectDistance, 2 * focalLength)) return 'At C';
  if (objectDistance > 2 * focalLength) return 'Beyond C';
  if (objectDistance > focalLength) return 'Between C and F';
  return 'Between F and P';
}

export function calculateMirrorImage({
  mirrorType,
  objectDistance,
  focalLength,
  objectHeight = 1,
}) {
  if (!['concave', 'convex'].includes(mirrorType)) {
    throw new TypeError('mirrorType must be concave or convex.');
  }
  if (!(objectDistance > 0) && objectDistance !== Infinity) {
    throw new RangeError('objectDistance must be a positive distance or Infinity.');
  }
  if (!(focalLength > 0) || !Number.isFinite(focalLength)) {
    throw new RangeError('focalLength must be a positive finite distance.');
  }
  if (!(objectHeight > 0) || !Number.isFinite(objectHeight)) {
    throw new RangeError('objectHeight must be a positive finite height.');
  }

  const objectDistanceSigned = objectDistance === Infinity ? -Infinity : -objectDistance;
  const focalLengthSigned = mirrorType === 'concave' ? -focalLength : focalLength;
  const reciprocalImageDistance = (1 / focalLengthSigned) - (1 / objectDistanceSigned);
  const imageAtInfinity = Math.abs(reciprocalImageDistance) <= EPSILON;
  const imageDistanceSigned = imageAtInfinity
    ? -Infinity
    : 1 / reciprocalImageDistance;
  const magnification = imageAtInfinity
    ? -Infinity
    : -imageDistanceSigned / objectDistanceSigned;
  const imageHeightSigned = magnification * objectHeight;
  const imageDistance = Math.abs(imageDistanceSigned);
  const imageHeight = Math.abs(imageHeightSigned);
  const magnitude = Math.abs(magnification);
  const objectAtFocus = mirrorType === 'concave' && near(objectDistance, focalLength);

  let nature;
  if (mirrorType === 'convex') nature = 'virtual';
  else if (objectAtFocus) nature = 'real (at infinity)';
  else nature = objectDistance > focalLength ? 'real' : 'virtual';

  const orientation = objectDistance === Infinity
    ? mirrorType === 'concave' ? 'inverted' : 'erect'
    : magnification < 0 ? 'inverted' : 'erect';
  const size = !Number.isFinite(magnitude)
    ? 'infinitely magnified'
    : near(magnitude, 1)
      ? 'same-sized'
      : magnitude > 1
        ? 'magnified'
        : 'diminished';

  return {
    mirrorType,
    objectDistance: objectDistance === Infinity ? Infinity : objectDistance,
    objectDistanceSigned,
    focalLength: focalLengthSigned,
    radiusOfCurvature: 2 * focalLength,
    imageDistance,
    imageDistanceSigned,
    magnification,
    imageHeight,
    imageHeightSigned,
    nature,
    orientation,
    size,
    objectRegion: classifyObjectRegion(mirrorType, objectDistance, focalLength),
    isAtInfinity: imageAtInfinity,
    objectAtInfinity: objectDistance === Infinity,
    formula: '1/v + 1/u = 1/f',
    magnificationFormula: 'm = h_i/h_o = -v/u',
  };
}

export function getImagePositionLabel(result) {
  if (result.isAtInfinity) return 'At infinity';
  if (result.mirrorType === 'convex') {
    return near(result.imageDistance, Math.abs(result.focalLength))
      ? 'At F behind the mirror'
      : 'Between P and F, behind the mirror';
  }
  if (result.imageDistanceSigned < 0) {
    if (near(result.imageDistance, result.radiusOfCurvature)) return 'At C';
    if (near(result.imageDistance, Math.abs(result.focalLength))) return 'At F';
    if (result.imageDistance > result.radiusOfCurvature) return 'Beyond C';
    if (result.imageDistance > Math.abs(result.focalLength)) return 'Between C and F';
  }
  return 'Behind the mirror';
}
