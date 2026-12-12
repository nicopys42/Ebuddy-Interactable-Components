import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDcNetwork } from './dcNetworkSolver.js';
import { calculateAtmosphericRefraction } from './atmosphereCalculations.js';
import { fieldInsideSolenoid } from './magnetismCalculations.js';

const solve = (edges) => calculateDcNetwork({ nodeCount: 4, edges, positiveNode: 0, negativeNode: 3, supplyVoltage: 12 });

test('solves a series network and reports the same current in each resistor', () => {
  const result = solve([{from:0,to:1,type:'resistor',resistance:10},{from:1,to:2,type:'resistor',resistance:20},{from:2,to:3,type:'wire'}]);
  assert.equal(result.status, 'closed');
  assert.ok(Math.abs(result.current - 0.4) < 1e-9);
  assert.ok(Math.abs(result.nodeVoltages[1] - 8) < 1e-9);
  assert.ok(Math.abs(result.componentReadings[1].current - 0.4) < 1e-9);
});

test('solves parallel branches', () => {
  const result = solve([{from:0,to:1,type:'wire'},{from:1,to:3,type:'resistor',resistance:10},{from:1,to:2,type:'resistor',resistance:20},{from:2,to:3,type:'wire'}]);
  assert.ok(Math.abs(result.current - 1.8) < 1e-9);
  assert.ok(Math.abs(result.equivalentResistance - 12 / 1.8) < 1e-9);
});

test('reports an open circuit and detects a wire short', () => {
  assert.equal(solve([]).status, 'open');
  assert.equal(solve([{from:0,to:3,type:'wire'}]).status, 'short');
});

test('atmospheric model raises the apparent ray and increases with layer contrast', () => {
  const weak = calculateAtmosphericRefraction({ trueElevationDeg: 10, densityChange: 20 });
  const strong = calculateAtmosphericRefraction({ trueElevationDeg: 10, densityChange: 100 });
  assert.ok(weak.refraction > 0);
  assert.ok(strong.refraction > weak.refraction);
});

test('iron-core solenoid model approaches saturation as current rises', () => {
  const low = fieldInsideSolenoid({ current: 1, turns: 1000, lengthCm: 30, relativePermeability: 1000 });
  const high = fieldInsideSolenoid({ current: 100, turns: 1000, lengthCm: 30, relativePermeability: 1000 });
  assert.ok(high > low);
  assert.ok(high <= 1600 && high > 1599.9);
});
