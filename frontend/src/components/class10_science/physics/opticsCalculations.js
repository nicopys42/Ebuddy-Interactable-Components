const DEG = Math.PI / 180;

function positive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be positive.`);
}

export function calculateRefraction({ incidentIndex, refractedIndex, incidentAngle }) {
  positive(incidentIndex, 'incidentIndex');
  positive(refractedIndex, 'refractedIndex');
  if (!Number.isFinite(incidentAngle) || incidentAngle < 0 || incidentAngle > 90) throw new RangeError('incidentAngle must be between 0 and 90 degrees.');
  const sinR = incidentIndex / refractedIndex * Math.sin(incidentAngle * DEG);
  const totalInternalReflection = sinR > 1;
  return {
    incidentIndex, refractedIndex, incidentAngle,
    refractedAngle: totalInternalReflection ? null : Math.asin(Math.min(1, sinR)) / DEG,
    criticalAngle: incidentIndex > refractedIndex ? Math.asin(refractedIndex / incidentIndex) / DEG : null,
    totalInternalReflection,
    bending: totalInternalReflection ? 'internal-reflection' : incidentIndex < refractedIndex ? 'towards' : incidentIndex > refractedIndex ? 'away' : 'straight',
  };
}

export function calculateGlassSlab({ incidentIndex = 1, slabIndex = 1.5, incidentAngle, thickness }) {
  positive(thickness, 'thickness');
  const result = calculateRefraction({ incidentIndex, refractedIndex: slabIndex, incidentAngle });
  if (result.totalInternalReflection) throw new RangeError('No transmitted ray for these inputs.');
  const i = incidentAngle * DEG;
  const r = result.refractedAngle * DEG;
  return { ...result, emergentAngle: incidentAngle, lateralDisplacement: thickness * Math.sin(i - r) / Math.cos(r), thickness };
}

export function calculateLensImage({ lensType, objectDistance, focalLength }) {
  if (!['convex', 'concave'].includes(lensType)) throw new TypeError('lensType must be convex or concave.');
  positive(objectDistance, 'objectDistance');
  positive(focalLength, 'focalLength');
  const u = -objectDistance;
  const f = lensType === 'convex' ? focalLength : -focalLength;
  const inverseV = 1 / f + 1 / u;
  const atInfinity = Math.abs(inverseV) < 1e-10;
  const v = atInfinity ? Infinity : 1 / inverseV;
  const m = atInfinity ? Infinity : v / u;
  const virtual = lensType === 'concave' || (Number.isFinite(v) && v < 0);
  return {
    lensType, objectDistance, objectDistanceSigned: u, focalLength: f,
    imageDistance: v, magnification: m, imageHeight: Math.abs(m),
    orientation: atInfinity && lensType === 'convex' ? 'inverted' : m < 0 ? 'inverted' : 'erect',
    nature: atInfinity ? 'real (at infinity)' : virtual ? 'virtual' : 'real',
    size: atInfinity ? 'highly enlarged' : Math.abs(m) > 1.001 ? 'magnified' : Math.abs(m) < .999 ? 'diminished' : 'same size',
    atInfinity,
  };
}

export function calculatePrismRefraction({ incidentAngle, prismIndex, apexAngle = 60 }) {
  positive(prismIndex, 'prismIndex');
  if (!Number.isFinite(incidentAngle) || incidentAngle <= 0 || incidentAngle >= 90) throw new RangeError('incidentAngle must be between 0 and 90 degrees.');
  if (!Number.isFinite(apexAngle) || apexAngle <= 0 || apexAngle >= 180) throw new RangeError('apexAngle must be between 0 and 180 degrees.');
  const firstInternalAngle = Math.asin(Math.sin(incidentAngle * DEG) / prismIndex) / DEG;
  const secondInternalAngle = apexAngle - firstInternalAngle;
  const sineEmergent = prismIndex * Math.sin(secondInternalAngle * DEG);
  const totalInternalReflection = sineEmergent > 1;
  const emergentAngle = totalInternalReflection ? null : Math.asin(Math.min(1, sineEmergent)) / DEG;
  return {
    incidentAngle,
    firstInternalAngle,
    secondInternalAngle,
    emergentAngle,
    totalInternalReflection,
    deviation: totalInternalReflection ? null : incidentAngle + emergentAngle - apexAngle,
  };
}

export function calculateRayleighScatteringRatio({ shorterWavelengthNm = 450, longerWavelengthNm = 650 } = {}) {
  positive(shorterWavelengthNm, 'shorterWavelengthNm');
  positive(longerWavelengthNm, 'longerWavelengthNm');
  if (shorterWavelengthNm >= longerWavelengthNm) throw new RangeError('The first wavelength must be shorter than the second.');
  return (longerWavelengthNm / shorterWavelengthNm) ** 4;
}
