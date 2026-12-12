import { calculateMirrorImage, getImagePositionLabel } from './mirrorCalculations.js';

const CONCAVE_DISTANCES = [5, 10, 15, 20, 30, 40];
const CONVEX_DISTANCES = [5, 10, 20, 30, 40, 60];

function pick(values, random) {
  return values[Math.min(values.length - 1, Math.floor(random() * values.length))];
}

export function createImageQuestion({ difficulty = 'beginner', random = Math.random } = {}) {
  const mirrorType = random() < 0.5 ? 'concave' : 'convex';
  const focalLength = 10;
  const distances = mirrorType === 'concave' ? CONCAVE_DISTANCES : CONVEX_DISTANCES;
  const availableDistances = difficulty === 'beginner'
    ? distances.filter((distance) => distance !== focalLength)
    : distances;
  const objectDistance = pick(availableDistances, random);
  const result = calculateMirrorImage({ mirrorType, objectDistance, focalLength, objectHeight: 4 });

  return {
    mirrorType,
    focalLength,
    objectDistance,
    difficulty,
    expected: {
      position: getImagePositionLabel(result),
      orientation: result.orientation,
      nature: result.nature,
      size: result.size,
    },
    ncertPage: 137,
  };
}

export function getRayRuleOptions(mirrorType, rayType) {
  const options = {
    parallel: mirrorType === 'concave'
      ? 'It reflects through the principal focus F.'
      : 'It diverges as if it came from the principal focus F behind the mirror.',
    focus: mirrorType === 'concave'
      ? 'It reflects parallel to the principal axis.'
      : 'A ray directed towards the virtual focus F reflects parallel to the principal axis.',
    center: 'It retraces its path because it meets the mirror along the normal through C.',
  };
  if (!Object.hasOwn(options, rayType)) throw new TypeError('Unknown principal ray type.');
  return options[rayType];
}
