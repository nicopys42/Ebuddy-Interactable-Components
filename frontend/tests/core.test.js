import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateSimulationContext, validateTeacherResponse } from '../src/services/odenService.js';
import { completeMirrorStage, emptyProgress, MIRROR_STAGE_IDS, recordMirrorChallengeResult, recordQuizAttempt, recordSimulationActivity, startChapter } from '../src/services/progressService.js';
import { calculateMirrorImage, getImagePositionLabel } from '../src/components/class10_science/physics/mirrorCalculations.js';
import { createImageQuestion, getRayRuleOptions } from '../src/components/class10_science/physics/physicsQuestionGenerator.js';
import { buildPrincipalRays, getFocusAlignment } from '../src/components/class10_science/physics/rayTracing.js';
import { calculateGlassSlab, calculateLensImage, calculatePrismRefraction, calculateRayleighScatteringRatio, calculateRefraction } from '../src/components/class10_science/physics/opticsCalculations.js';
import { calculateEquivalentResistance, calculateHeating, calculateOhmsLaw, calculateParallelMeasurements, calculatePower, calculateResistance, calculateSeriesMeasurements, calculateWireResistance } from '../src/services/physics/electricityCalculations.js';
import { fieldAtLoopCenter, fieldAroundStraightWire, fieldInsideSolenoid, forceOnConductor } from '../src/services/physics/magnetismCalculations.js';
import { getSimulationForTopic } from '../src/components/physics-studio/SimulationRegistry.js';

const curriculumRoot = resolve('src/curriculum/class10/science');

 test('curriculum index resolves all 13 chapter records', () => {
  const index = JSON.parse(readFileSync(resolve(curriculumRoot, 'curriculum-index.json'), 'utf8'));
  assert.equal(index.chapters.length, 13);
  const topicIds = new Set();
  for (const [chapterIndex, chapter] of index.chapters.entries()) {
    const chapterPath = resolve(curriculumRoot, chapter.dataFile);
    assert.equal(existsSync(chapterPath), true, `${chapter.chapterId} data file exists`);
    const record = JSON.parse(readFileSync(chapterPath, 'utf8'));
    assert.equal(record.chapterId, chapter.chapterId);
    assert.equal(record.title, chapter.title);
    assert.ok(record.topics.length > 0, `${chapter.chapterId} has indexed topics`);
    const printedStart = record.printedPageStart || record.sourcePages.printed[0];
    const nextChapterStart = index.chapters[chapterIndex + 1]?.printedPageStart || 218;
    for (const topic of record.topics) {
      assert.equal(topicIds.has(topic.topicId), false, `${topic.topicId} is unique`);
      topicIds.add(topic.topicId);
      assert.ok(topic.ncertPages.length > 0, `${topic.topicId} has a source page`);
      assert.ok(topic.ncertPages.every((page) => page >= printedStart && page < nextChapterStart), `${topic.topicId} page is in its chapter`);
    }
  }
});

test('Oden response validator accepts a structured response', () => {
  const response = validateTeacherResponse({
    chapterId: 'chapter-09',
    topicId: 'reflection-of-light',
    answer: 'The angle of reflection equals the angle of incidence.',
    avatar: { emotion: 'friendly', animation: 'explaining' },
    visual: { type: 'interactive_diagram', component: 'ReflectionDiagram' },
    sources: [{ chapter: 9, page: 134, section: '9.1' }],
  });
  assert.equal(response.sources[0].page, 134);
  assert.equal(response.avatar.animation, 'explaining');
});

test('Oden response validator rejects unsupported commands and malformed sources', () => {
  assert.throws(() => validateTeacherResponse({
    chapterId: 'chapter-09',
    topicId: 'reflection-of-light',
    answer: 'Answer',
    avatar: { animation: 'execute' },
  }));
  assert.throws(() => validateTeacherResponse({
    chapterId: 'chapter-09',
    topicId: 'reflection-of-light',
    answer: 'Answer',
    sources: [{ chapter: 9, page: '134' }],
  }));
});

test('Oden simulation context includes only validated mirror state', () => {
  const context = validateSimulationContext({
    mirrorType: 'concave',
    objectDistance: 36,
    objectDistanceSigned: -36,
    focalLength: -12,
    imageDistance: -18,
    imageOrientation: 'inverted',
    imageNature: 'real',
    imageSize: 'diminished',
    imagePosition: 'Between C and F',
    learningStage: 'Experiment with Concave Mirrors',
    arbitraryCode: 'not copied',
  });
  assert.equal(context.objectDistanceSigned, -36);
  assert.equal('arbitraryCode' in context, false);
  assert.throws(() => validateSimulationContext({ mirrorType: 'unknown' }));
});

test('incorrect quiz attempts do not complete topics; correct attempts do', () => {
  const quiz = { quizId: 'reflection', topicId: 'reflection-of-light', correctAnswer: '35°' };
  const firstAttempt = recordQuizAttempt(emptyProgress(), quiz, '55°', 'chapter-09');
  assert.deepEqual(firstAttempt.completedTopicIds, []);
  assert.equal(firstAttempt.quizAttempts.reflection.correct, false);

  const correctAttempt = recordQuizAttempt(firstAttempt, quiz, '35°', 'chapter-09');
  assert.deepEqual(correctAttempt.completedTopicIds, ['reflection-of-light']);
  assert.equal(correctAttempt.quizAttempts.reflection.correct, true);
});

test('chapter starts are recorded once without mutating prior state', () => {
  const initial = emptyProgress();
  const started = startChapter(initial, 'chapter-09');
  assert.deepEqual(initial.chaptersStarted, []);
  assert.deepEqual(started.chaptersStarted, ['chapter-09']);
  assert.equal(startChapter(started, 'chapter-09'), started);
});

test('mirror learning stages unlock sequentially', () => {
  const initial = emptyProgress();
  assert.equal(completeMirrorStage(initial, MIRROR_STAGE_IDS[1]), initial);
  const first = completeMirrorStage(initial, MIRROR_STAGE_IDS[0]);
  assert.deepEqual(first.completedMirrorStages, [MIRROR_STAGE_IDS[0]]);
  const second = completeMirrorStage(first, MIRROR_STAGE_IDS[1]);
  assert.deepEqual(second.completedMirrorStages, MIRROR_STAGE_IDS.slice(0, 2));
});

test('mirror challenge score and streak persist correctly across outcomes', () => {
  const first = recordMirrorChallengeResult(emptyProgress(), { correct: true, points: 3 });
  assert.equal(first.mirrorChallengeScore, 3);
  assert.equal(first.mirrorChallengeStreak, 1);
  const next = recordMirrorChallengeResult(first, { correct: false, points: 1 });
  assert.equal(next.mirrorChallengeScore, 4);
  assert.equal(next.mirrorChallengeStreak, 0);
});

test('concave mirror images follow the NCERT cases and Cartesian signs', () => {
  const beyondC = calculateMirrorImage({ mirrorType: 'concave', objectDistance: 30, focalLength: 10 });
  assert.ok(Math.abs(beyondC.imageDistanceSigned + 15) < 1e-8);
  assert.equal(beyondC.nature, 'real');
  assert.equal(beyondC.orientation, 'inverted');
  assert.equal(beyondC.size, 'diminished');

  const atC = calculateMirrorImage({ mirrorType: 'concave', objectDistance: 20, focalLength: 10 });
  assert.ok(Math.abs(atC.imageDistanceSigned + 20) < 1e-8);
  assert.equal(atC.size, 'same-sized');
  assert.equal(getImagePositionLabel(atC), 'At C');

  const betweenCAndF = calculateMirrorImage({ mirrorType: 'concave', objectDistance: 15, focalLength: 10 });
  assert.ok(Math.abs(betweenCAndF.imageDistanceSigned + 30) < 1e-8);
  assert.equal(betweenCAndF.size, 'magnified');

  const betweenFAndP = calculateMirrorImage({ mirrorType: 'concave', objectDistance: 5, focalLength: 10 });
  assert.ok(Math.abs(betweenFAndP.imageDistanceSigned - 10) < 1e-8);
  assert.equal(betweenFAndP.nature, 'virtual');
  assert.equal(betweenFAndP.orientation, 'erect');
});

test('mirror focus and infinity cases avoid invalid numeric output', () => {
  const atFocus = calculateMirrorImage({ mirrorType: 'concave', objectDistance: 10, focalLength: 10 });
  assert.equal(atFocus.isAtInfinity, true);
  assert.equal(atFocus.nature, 'real (at infinity)');
  assert.equal(atFocus.orientation, 'inverted');
  assert.equal(getImagePositionLabel(atFocus), 'At infinity');

  const atInfinity = calculateMirrorImage({ mirrorType: 'concave', objectDistance: Infinity, focalLength: 10 });
  assert.equal(atInfinity.imageDistanceSigned, -10);
  assert.equal(atInfinity.isAtInfinity, false);
  assert.equal(atInfinity.orientation, 'inverted');
  assert.equal(atInfinity.size, 'diminished');
  assert.equal(getImagePositionLabel(atInfinity), 'At F');

  const convexAtInfinity = calculateMirrorImage({ mirrorType: 'convex', objectDistance: Infinity, focalLength: 10 });
  assert.equal(convexAtInfinity.imageDistanceSigned, 10);
  assert.equal(convexAtInfinity.orientation, 'erect');
  assert.equal(getImagePositionLabel(convexAtInfinity), 'At F behind the mirror');
});

test('convex mirror images are virtual, erect, and diminished', () => {
  const image = calculateMirrorImage({ mirrorType: 'convex', objectDistance: 20, focalLength: 10 });
  assert.ok(Math.abs(image.imageDistanceSigned - (20 / 3)) < 1e-8);
  assert.ok(Math.abs(image.magnification - (1 / 3)) < 1e-8);
  assert.equal(image.nature, 'virtual');
  assert.equal(image.orientation, 'erect');
  assert.equal(image.size, 'diminished');
  assert.equal(getImagePositionLabel(image), 'Between P and F, behind the mirror');
});

test('mirror calculations reject invalid distances and mirror types', () => {
  assert.throws(() => calculateMirrorImage({ mirrorType: 'plane', objectDistance: 10, focalLength: 10 }));
  assert.throws(() => calculateMirrorImage({ mirrorType: 'concave', objectDistance: 0, focalLength: 10 }));
  assert.throws(() => calculateMirrorImage({ mirrorType: 'convex', objectDistance: 10, focalLength: -10 }));
});

test('mirror challenge generator creates valid concave and convex cases', () => {
  const concaveQuestion = createImageQuestion({ random: () => 0 });
  const convexQuestion = createImageQuestion({ random: () => 0.7 });
  assert.equal(concaveQuestion.mirrorType, 'concave');
  assert.equal(convexQuestion.mirrorType, 'convex');
  assert.ok(concaveQuestion.objectDistance > 0);
  assert.ok(convexQuestion.objectDistance > 0);
  assert.equal(concaveQuestion.expected.nature, 'virtual');
  assert.equal(convexQuestion.expected.nature, 'virtual');
});

test('principal-ray rules distinguish concave and convex mirrors', () => {
  assert.match(getRayRuleOptions('concave', 'parallel'), /through the principal focus/);
  assert.match(getRayRuleOptions('convex', 'parallel'), /as if it came from/);
  assert.match(getRayRuleOptions('concave', 'center'), /retraces its path/);
  assert.throws(() => getRayRuleOptions('concave', 'unknown'));
});

test('ray geometry keeps convex reflected rays separate from virtual extensions', () => {
  const diagram = buildPrincipalRays({ mirrorType: 'convex', objectDistance: 20, focalLength: 10, objectHeight: 4 });
  const parallelRay = diagram.rays.find((ray) => ray.id === 'parallel-focus');
  assert.ok(parallelRay.reflected.at(-1).x < 0);
  assert.ok(parallelRay.extension.at(-1).x > 0);
});

test('ray geometry remains finite at focus and infinity; parallel rays reach the focus region', () => {
  for (const objectDistance of [10, Infinity]) {
    const diagram = buildPrincipalRays({ mirrorType: 'concave', objectDistance, focalLength: 10, objectHeight: 4 });
    for (const ray of diagram.rays) {
      for (const path of [ray.incident, ray.reflected, ray.extension]) {
        for (const point of path) {
          assert.ok(Number.isFinite(point.x));
          assert.ok(Number.isFinite(point.y));
        }
      }
    }
  }
  assert.equal(getFocusAlignment({ incomingAngleDegrees: 0 }).aligned, true);
});

test('Snell calculation bends toward and away from the normal and detects total internal reflection', () => {
  const intoGlass = calculateRefraction({ incidentIndex: 1, refractedIndex: 1.5, incidentAngle: 45 });
  assert.ok(intoGlass.refractedAngle < intoGlass.incidentAngle);
  assert.equal(intoGlass.bending, 'towards');
  const leavingGlass = calculateRefraction({ incidentIndex: 1.5, refractedIndex: 1, incidentAngle: 50 });
  assert.equal(leavingGlass.totalInternalReflection, true);
  assert.equal(leavingGlass.refractedAngle, null);
  assert.equal(leavingGlass.bending, 'internal-reflection');
});

test('parallel glass slab emergent ray is parallel and has a positive lateral shift', () => {
  const result = calculateGlassSlab({ incidentAngle: 45, thickness: 80 });
  assert.equal(result.emergentAngle, 45);
  assert.ok(result.refractedAngle < result.incidentAngle);
  assert.ok(result.lateralDisplacement > 0);
});

test('lens calculations use Cartesian signs and handle convex focus and concave image cases', () => {
  const convex = calculateLensImage({ lensType: 'convex', objectDistance: 60, focalLength: 30 });
  assert.ok(Math.abs(convex.imageDistance - 60) < 1e-8);
  assert.equal(convex.orientation, 'inverted');
  assert.equal(convex.nature, 'real');
  const atFocus = calculateLensImage({ lensType: 'convex', objectDistance: 30, focalLength: 30 });
  assert.equal(atFocus.atInfinity, true);
  assert.equal(atFocus.orientation, 'inverted');
  const concave = calculateLensImage({ lensType: 'concave', objectDistance: 60, focalLength: 30 });
  assert.ok(concave.imageDistance < 0);
  assert.equal(concave.orientation, 'erect');
  assert.equal(concave.nature, 'virtual');
});

test('electricity calculations agree across Ohm, series/parallel, heating, resistance and power laws', () => {
  assert.equal(calculateOhmsLaw({ voltage: 6, resistance: 3 }).current, 2);
  assert.equal(calculateEquivalentResistance([4, 6], 'series'), 10);
  assert.ok(Math.abs(calculateEquivalentResistance([4, 6], 'parallel') - 2.4) < 1e-10);
  assert.equal(calculateResistance({ resistivity: 2, length: 4, area: 2 }), 4);
  assert.equal(calculateHeating({ current: 2, resistance: 3, time: 5 }), 60);
  assert.deepEqual(calculatePower({ voltage: 6, current: 2, resistance: 3 }), { vi: 12, i2r: 12, v2r: 12 });
});

test('recording an experiment logs an attempt and time without marking an answer wrong or awarding XP', () => {
  const progress = recordSimulationActivity(emptyProgress(), { topicId: 'ohms-law', activityType: 'experiment-observation', correct: null, elapsedTimeMs: 1200 });
  assert.equal(progress.simulationActivity['ohms-law'].experimentsAttempted, 1);
  assert.equal(progress.simulationActivity['ohms-law'].incorrectAnswers, 0);
  assert.equal(progress.simulationActivity['ohms-law'].xpEarned, 0);
  assert.equal(progress.simulationActivity['ohms-law'].learningTimeMs, 1200);
});

test('every topic in all 13 Class 10 Science chapters resolves to a simulation', () => {
  const index = JSON.parse(readFileSync(resolve(curriculumRoot, 'curriculum-index.json'), 'utf8'));
  for (const chapterId of index.chapters.map((chapter) => chapter.chapterId)) {
    const chapter = JSON.parse(readFileSync(resolve(curriculumRoot, 'chapters', `${chapterId}.json`), 'utf8'));
    for (const topic of chapter.topics) assert.ok(getSimulationForTopic(topic.topicId), `${topic.topicId} has a registered simulation`);
  }
});

test('prism dispersion follows Snell refraction and blue scatters more than red', () => {
  const red = calculatePrismRefraction({ incidentAngle: 45, prismIndex: 1.514 });
  const violet = calculatePrismRefraction({ incidentAngle: 45, prismIndex: 1.532 });
  assert.equal(red.totalInternalReflection, false);
  assert.ok(violet.deviation > red.deviation);
  assert.ok(calculateRayleighScatteringRatio() > 4);
});

test('series and parallel branch readings obey circuit laws', () => {
  const series = calculateSeriesMeasurements({ resistors: [4, 6], voltage: 10 });
  assert.equal(series.equivalentResistance, 10);
  assert.equal(series.branches[0].current, series.branches[1].current);
  assert.ok(Math.abs(series.branches.reduce((sum, branch) => sum + branch.voltage, 0) - 10) < 1e-10);
  const parallel = calculateParallelMeasurements({ resistors: [4, 6], voltage: 12 });
  assert.equal(parallel.branches[0].voltage, parallel.branches[1].voltage);
  assert.ok(Math.abs(parallel.totalCurrent - parallel.branches.reduce((sum, branch) => sum + branch.current, 0)) < 1e-10);
});

test('wire resistance uses material, geometry and temperature; rejects invalid dimensions', () => {
  const thin = calculateWireResistance({ material: 'copper', length: 2, areaMm2: 1, temperatureC: 20 });
  const thick = calculateWireResistance({ material: 'copper', length: 2, areaMm2: 2, temperatureC: 20 });
  const warmer = calculateWireResistance({ material: 'copper', length: 2, areaMm2: 1, temperatureC: 80 });
  assert.ok(Math.abs(thin.resistance / thick.resistance - 2) < 1e-10);
  assert.ok(warmer.resistance > thin.resistance);
  assert.throws(() => calculateWireResistance({ material: 'wood', length: 1, areaMm2: 1 }));
});

test('magnetic field and force models respond to current, distance, turns and angle', () => {
  assert.ok(fieldAroundStraightWire({ current: 4, radiusCm: 2 }) > fieldAroundStraightWire({ current: 2, radiusCm: 2 }));
  assert.ok(fieldAtLoopCenter({ current: 3, turns: 10, radiusCm: 5 }) > fieldAtLoopCenter({ current: 3, turns: 5, radiusCm: 5 }));
  assert.ok(fieldInsideSolenoid({ current: 3, turns: 100, lengthCm: 50, relativePermeability: 100 }) > fieldInsideSolenoid({ current: 3, turns: 100, lengthCm: 50 }));
  assert.equal(forceOnConductor({ magneticFieldT: .2, current: 2, lengthM: .5, angleDegrees: 0 }), 0);
  assert.ok(Math.abs(forceOnConductor({ magneticFieldT: .2, current: 2, lengthM: .5, angleDegrees: 90 }) - .2) < 1e-10);
});
