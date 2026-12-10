const DEGREES_TO_RADIANS = Math.PI / 180;
const RADIANS_TO_DEGREES = 180 / Math.PI;

function requirePositiveFinite(value, label) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive finite number.`);
  }
}

export function calculateRefraction({ incidentIndex, refractedIndex, incidentAngle }) {
  requirePositiveFinite(incidentIndex, 'incidentIndex');
  requirePositiveFinite(refractedIndex, 'refractedIndex');
  if (!Number.isFinite(incidentAngle) || incidentAngle < 0 || incidentAngle > 90) {
    throw new RangeError('incidentAngle must be between 0 and 90 degrees.');
  }

  const sineOfRefractedAngle = (incidentIndex / refractedIndex)
    * Math.sin(incidentAngle * DEGREES_TO_RADIANS);
  const totalInternalReflection = sineOfRefractedAngle > 1;
  const refractedAngle = totalInternalReflection
    ? null
    : Math.asin(Math.min(1, Math.max(0, sineOfRefractedAngle))) * RADIANS_TO_DEGREES;
  const criticalAngle = incidentIndex > refractedIndex
    ? Math.asin(refractedIndex / incidentIndex) * RADIANS_TO_DEGREES
    : null;

  return {
    incidentIndex,
    refractedIndex,
    incidentAngle,
    refractedAngle,
    criticalAngle,
    totalInternalReflection,
    bending: totalInternalReflection
      ? 'internal-reflection'
      : incidentIndex < refractedIndex ? 'towards' : incidentIndex > refractedIndex ? 'away' : 'straight',
    formula: 'n₁ sin(i) = n₂ sin(r)',
  };
}

export function calculateGlassSlab({
  incidentIndex = 1,
  slabIndex = 1.5,
  incidentAngle,
  thickness,
}) {
  requirePositiveFinite(thickness, 'thickness');
  const interfaceResult = calculateRefraction({
    incidentIndex,
    refractedIndex: slabIndex,
    incidentAngle,
  });
  if (interfaceResult.totalInternalReflection) {
    throw new RangeError('A refracted path does not exist for these media and angle.');
  }
  const incidentRadians = incidentAngle * DEGREES_TO_RADIANS;
  const refractedRadians = interfaceResult.refractedAngle * DEGREES_TO_RADIANS;
  const lateralDisplacement = thickness
    * Math.sin(incidentRadians - refractedRadians)
    / Math.cos(refractedRadians);

  return {
    ...interfaceResult,
    emergentAngle: incidentAngle,
    lateralDisplacement,
    thickness,
  };
}

export function calculateLensImage({ lensType, objectDistance, focalLength }) {
  if (!['convex', 'concave'].includes(lensType)) {
    throw new TypeError('lensType must be convex or concave.');
  }
  if (!(objectDistance > 0) || !Number.isFinite(objectDistance)) {
    throw new RangeError('objectDistance must be a positive finite number.');
  }
  if (!(focalLength > 0) || !Number.isFinite(focalLength)) {
    throw new RangeError('focalLength must be a positive finite number.');
  }

  const u = -objectDistance;
  const f = lensType === 'convex' ? focalLength : -focalLength;
  const reciprocalImageDistance = (1 / f) + (1 / u);
  const atInfinity = Math.abs(reciprocalImageDistance) < 1e-10;
  const v = atInfinity ? Infinity : 1 / reciprocalImageDistance;
  const magnification = atInfinity ? Infinity : v / u;
  const nature = lensType === 'concave' || (Number.isFinite(v) && v < 0) ? 'virtual' : 'real';

  return {
    lensType,
    objectDistance,
    objectDistanceSigned: u,
    focalLength: f,
    imageDistance: v,
    magnification,
    imageHeight: Number.isFinite(magnification) ? Math.abs(magnification) : Infinity,
    orientation: magnification < 0 ? 'inverted' : 'erect',
    nature,
    size: !Number.isFinite(magnification) ? 'infinitely magnified' : Math.abs(magnification) > 1.001 ? 'magnified' : Math.abs(magnification) < .999 ? 'diminished' : 'same size',
    atInfinity,
    formula: '1/f = 1/v − 1/u',
    magnificationFormula: 'm = hᵢ/hₒ = v/u',
  };
}
