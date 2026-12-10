const STORAGE_KEY = 'ebuddy.class10Science.progress.v1';
export const MIRROR_STAGE_IDS = [
  'discover-reflection',
  'meet-spherical-mirrors',
  'mirror-components',
  'principal-rays',
  'experiment-concave',
  'experiment-convex',
  'image-formation',
  'mirror-formula',
  'physics-challenges',
  'final-assessment',
];

export function emptyProgress() {
  return {
    chaptersStarted: [],
    completedTopicIds: [],
    quizAttempts: {},
    completedMirrorStages: [],
    mirrorChallengeScore: 0,
    mirrorChallengeStreak: 0,
    simulationActivity: {},
  };
}

function getStorage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadProgress() {
  const storage = getStorage();
  if (!storage) return emptyProgress();
  try {
    const stored = JSON.parse(storage.getItem(STORAGE_KEY) || 'null');
    if (!stored || typeof stored !== 'object') return emptyProgress();
    return {
      chaptersStarted: Array.isArray(stored.chaptersStarted) ? stored.chaptersStarted : [],
      completedTopicIds: Array.isArray(stored.completedTopicIds) ? stored.completedTopicIds : [],
      quizAttempts: stored.quizAttempts && typeof stored.quizAttempts === 'object'
        ? stored.quizAttempts
        : {},
      completedMirrorStages: Array.isArray(stored.completedMirrorStages)
        ? stored.completedMirrorStages
        : [],
      mirrorChallengeScore: Number.isFinite(stored.mirrorChallengeScore)
        ? Math.max(0, stored.mirrorChallengeScore)
        : 0,
      mirrorChallengeStreak: Number.isFinite(stored.mirrorChallengeStreak)
        ? Math.max(0, stored.mirrorChallengeStreak)
        : 0,
      simulationActivity: stored.simulationActivity && typeof stored.simulationActivity === 'object'
        ? stored.simulationActivity
        : {},
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function startChapter(progress, chapterId) {
  if (progress.chaptersStarted.includes(chapterId)) return progress;
  return { ...progress, chaptersStarted: [...progress.chaptersStarted, chapterId] };
}

export function completeMirrorStage(progress, stageId) {
  const expectedStage = MIRROR_STAGE_IDS[progress.completedMirrorStages.length];
  if (stageId !== expectedStage) return progress;
  return {
    ...progress,
    completedMirrorStages: [...progress.completedMirrorStages, stageId],
  };
}

export function recordMirrorChallengeResult(progress, { correct, points }) {
  const score = Math.max(0, Number.isFinite(points) ? points : 0);
  return {
    ...progress,
    mirrorChallengeScore: (progress.mirrorChallengeScore || 0) + score,
    mirrorChallengeStreak: correct ? (progress.mirrorChallengeStreak || 0) + 1 : 0,
  };
}

export function recordQuizAttempt(progress, quiz, selectedAnswer, chapterId = 'chapter-09') {
  const correct = selectedAnswer === quiz.correctAnswer;
  const completedTopicIds = correct && !progress.completedTopicIds.includes(quiz.topicId)
    ? [...progress.completedTopicIds, quiz.topicId]
    : progress.completedTopicIds;

  return {
    ...progress,
    chaptersStarted: progress.chaptersStarted.includes(chapterId)
      ? progress.chaptersStarted
      : [...progress.chaptersStarted, chapterId],
    completedTopicIds,
    quizAttempts: {
      ...progress.quizAttempts,
      [quiz.quizId]: {
        selectedAnswer,
        correct,
        attemptedAt: new Date().toISOString(),
      },
    },
  };
}

export function recordSimulationActivity(progress, {
  topicId,
  activityType,
  correct = null,
  xpEarned = 0,
  elapsedTimeMs = 0,
}) {
  if (typeof topicId !== 'string' || !topicId.trim()) return progress;
  const previous = progress.simulationActivity?.[topicId] || {
    experimentsAttempted: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    xpEarned: 0,
    learningTimeMs: 0,
    completed: false,
  };
  const wasCorrect = correct === true;
  const wasIncorrect = correct === false;
  const next = {
    ...previous,
    experimentsAttempted: previous.experimentsAttempted + 1,
    correctAnswers: previous.correctAnswers + (wasCorrect ? 1 : 0),
    incorrectAnswers: previous.incorrectAnswers + (wasIncorrect ? 1 : 0),
    xpEarned: previous.xpEarned + (wasCorrect ? Math.max(0, Number(xpEarned) || 0) : 0),
    learningTimeMs: previous.learningTimeMs + Math.max(0, Number(elapsedTimeMs) || 0),
    completed: previous.completed || (wasCorrect && previous.correctAnswers + 1 >= 3),
    lastActivityType: typeof activityType === 'string' ? activityType : 'experiment',
    lastActivityAt: new Date().toISOString(),
  };
  return {
    ...progress,
    completedTopicIds: next.completed && !progress.completedTopicIds.includes(topicId)
      ? [...progress.completedTopicIds, topicId]
      : progress.completedTopicIds,
    simulationActivity: {
      ...progress.simulationActivity,
      [topicId]: next,
    },
  };
}

export function getTotalXp(progress) {
  const quizXp = Object.values(progress.quizAttempts || {}).filter((attempt) => attempt?.correct).length * 10;
  const simulationXp = Object.values(progress.simulationActivity || {}).reduce(
    (total, activity) => total + (Number.isFinite(activity?.xpEarned) ? activity.xpEarned : 0),
    0,
  );
  return quizXp + simulationXp + (Number.isFinite(progress.mirrorChallengeScore) ? progress.mirrorChallengeScore : 0);
}
