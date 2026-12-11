function positive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be positive.`);
}

export function calculateOhmsLaw({ voltage, resistance }) {
  positive(voltage, 'voltage'); positive(resistance, 'resistance');
  const current = voltage / resistance;
  return { voltage, resistance, current, power: voltage * current };
}

export function calculateResistance({ resistivity, length, area }) {
  positive(resistivity, 'resistivity'); positive(length, 'length'); positive(area, 'area');
  return resistivity * length / area;
}

export function calculateEquivalentResistance(resistors, configuration) {
  if (!Array.isArray(resistors) || !resistors.length || resistors.some((r) => !Number.isFinite(r) || r <= 0)) throw new RangeError('Resistors must be positive finite values.');
  if (configuration === 'series') return resistors.reduce((sum, r) => sum + r, 0);
  if (configuration === 'parallel') return 1 / resistors.reduce((sum, r) => sum + 1 / r, 0);
  throw new TypeError('configuration must be series or parallel.');
}

export function calculateHeating({ current, resistance, time }) {
  positive(current, 'current'); positive(resistance, 'resistance'); positive(time, 'time');
  return current * current * resistance * time;
}

export function calculatePower({ voltage, current, resistance }) {
  positive(voltage, 'voltage'); positive(current, 'current'); positive(resistance, 'resistance');
  return { vi: voltage * current, i2r: current * current * resistance, v2r: voltage * voltage / resistance };
}

export function calculateSeriesMeasurements({ resistors, voltage }) {
  positive(voltage, 'voltage');
  const equivalentResistance = calculateEquivalentResistance(resistors, 'series');
  const current = voltage / equivalentResistance;
  return { equivalentResistance, totalCurrent: current, branches: resistors.map((resistance) => ({ resistance, current, voltage: current * resistance })) };
}

export function calculateParallelMeasurements({ resistors, voltage }) {
  positive(voltage, 'voltage');
  const equivalentResistance = calculateEquivalentResistance(resistors, 'parallel');
  const branches = resistors.map((resistance) => ({ resistance, voltage, current: voltage / resistance }));
  return { equivalentResistance, totalCurrent: branches.reduce((sum, branch) => sum + branch.current, 0), branches };
}

export const WIRE_MATERIALS = {
  copper: { label: 'Copper', resistivity: 1.68e-8, temperatureCoefficient: 0.0039 },
  aluminium: { label: 'Aluminium', resistivity: 2.82e-8, temperatureCoefficient: 0.0040 },
  nichrome: { label: 'Nichrome', resistivity: 1.10e-6, temperatureCoefficient: 0.0004 },
};

export function calculateWireResistance({ material = 'copper', length, areaMm2, temperatureC = 20 }) {
  positive(length, 'length'); positive(areaMm2, 'areaMm2');
  if (!Number.isFinite(temperatureC) || temperatureC < -273.15) throw new RangeError('temperatureC must be above absolute zero.');
  const selected = WIRE_MATERIALS[material];
  if (!selected) throw new TypeError('Unsupported wire material.');
  const adjustedResistivity = selected.resistivity * (1 + selected.temperatureCoefficient * (temperatureC - 20));
  return { resistance: adjustedResistivity * length / (areaMm2 * 1e-6), resistivity: adjustedResistivity, material: selected.label };
}
