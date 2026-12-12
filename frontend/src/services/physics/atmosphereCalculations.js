/** Illustrative plane-parallel atmosphere model; it omits Earth curvature and weather. */
export function calculateAtmosphericRefraction({ trueElevationDeg, densityChange = 50, layers = 80 }) {
  if (!Number.isFinite(trueElevationDeg) || trueElevationDeg <= 0 || trueElevationDeg > 90) throw new RangeError('trueElevationDeg must be greater than 0 and at most 90.');
  if (!Number.isFinite(densityChange) || densityChange < 0 || densityChange > 100) throw new RangeError('densityChange must be from 0 to 100.');
  if (!Number.isInteger(layers) || layers < 2) throw new RangeError('layers must be an integer of at least two.');
  const topIndex = 1;
  const surfaceIndex = 1 + 0.000277 * (densityChange / 100);
  const trueElevation = trueElevationDeg * Math.PI / 180;
  const invariant = topIndex * Math.cos(trueElevation);
  const surfaceCosine = Math.min(1, invariant / surfaceIndex);
  const apparentElevation = Math.acos(surfaceCosine) * 180 / Math.PI;
  return { apparentElevation, refraction: apparentElevation - trueElevationDeg, surfaceIndex, layers };
}
