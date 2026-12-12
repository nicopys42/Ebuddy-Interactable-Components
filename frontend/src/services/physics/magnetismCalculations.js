const MU0 = 4 * Math.PI * 1e-7;

function positive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be positive.`);
}

export function fieldAroundStraightWire({ current, radiusCm }) {
  positive(current, 'current'); positive(radiusCm, 'radiusCm');
  return MU0 * current / (2 * Math.PI * radiusCm / 100) * 1e6;
}

export function fieldAtLoopCenter({ current, turns = 1, radiusCm }) {
  positive(current, 'current'); positive(turns, 'turns'); positive(radiusCm, 'radiusCm');
  return MU0 * turns * current / (2 * radiusCm / 100) * 1e3;
}

export function fieldInsideSolenoid({ current, turns, lengthCm, relativePermeability = 1 }) {
  positive(current, 'current'); positive(turns, 'turns'); positive(lengthCm, 'lengthCm'); positive(relativePermeability, 'relativePermeability');
  const idealFieldTesla = MU0 * relativePermeability * (turns / (lengthCm / 100)) * current;
  // A simple saturation curve keeps the classroom model finite; it is not an iron B-H curve.
  return 1.6 * Math.tanh(idealFieldTesla / 1.6) * 1e3;
}

export function forceOnConductor({ magneticFieldT, current, lengthM, angleDegrees = 90 }) {
  positive(magneticFieldT, 'magneticFieldT'); positive(current, 'current'); positive(lengthM, 'lengthM');
  if (!Number.isFinite(angleDegrees) || angleDegrees < 0 || angleDegrees > 180) throw new RangeError('angleDegrees must be from 0 to 180.');
  return magneticFieldT * current * lengthM * Math.sin(angleDegrees * Math.PI / 180);
}
