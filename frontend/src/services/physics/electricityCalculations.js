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
