import { LearningRound, type LearningGroupState, type WordProgress } from "@/lib/types/learning";

const DEFAULT_GROUP_SIZE = 20;
const DEFAULT_ACTIVE_POOL_SIZE = 5;

function createWordProgress(wordId: string): WordProgress {
  return {
    wordId,
    round: LearningRound.Round1,
    mastered: false,
    shownCount: 0,
    lastSeenStep: -1,
  };
}

export function createLearningGroup(
  wordIds: string[],
  groupIndex: number,
  groupSize = DEFAULT_GROUP_SIZE,
): LearningGroupState {
  const groupWordIds = wordIds.slice(0, groupSize);
  const activeLimit = Math.min(DEFAULT_ACTIVE_POOL_SIZE, groupWordIds.length);
  const activeWordIds = groupWordIds.slice(0, activeLimit);
  const pendingWordIds = groupWordIds.slice(activeLimit);

  const progressMap = groupWordIds.reduce<Record<string, WordProgress>>((acc, wordId) => {
    acc[wordId] = createWordProgress(wordId);
    return acc;
  }, {});

  return {
    groupId: `group-${groupIndex}-${Date.now()}`,
    wordIds: groupWordIds,
    activeWordIds,
    pendingWordIds,
    masteredWordIds: [],
    progressMap,
    stepCounter: 0,
    rotationCursor: 0,
  };
}

export function pickNextWordId(group: LearningGroupState): string | undefined {
  if (!group.activeWordIds.length) return undefined;
  for (let i = 0; i < group.activeWordIds.length; i += 1) {
    const index = (group.rotationCursor + i) % group.activeWordIds.length;
    const wordId = group.activeWordIds[index];
    const progress = group.progressMap[wordId];
    if (progress && !progress.mastered) {
      return wordId;
    }
  }
  return undefined;
}

function applyAnswerToRound(progress: WordProgress, passed: boolean): WordProgress {
  if (passed) {
    if (progress.round === LearningRound.Round1) {
      return { ...progress, round: LearningRound.Round2, lastResult: "pass" };
    }
    if (progress.round === LearningRound.Round2) {
      return { ...progress, round: LearningRound.Round3, lastResult: "pass" };
    }
    return { ...progress, mastered: true, lastResult: "pass" };
  }

  if (progress.round === LearningRound.Round1) {
    return { ...progress, round: LearningRound.Round1, lastResult: "fail" };
  }
  // Round2 / Round3 fail should reset to Round1.
  return { ...progress, round: LearningRound.Round1, lastResult: "fail" };
}

function refillActivePool(group: LearningGroupState): LearningGroupState {
  if (group.activeWordIds.length >= DEFAULT_ACTIVE_POOL_SIZE || group.pendingWordIds.length === 0) {
    return group;
  }
  const [nextWord, ...restPending] = group.pendingWordIds;
  return {
    ...group,
    activeWordIds: [...group.activeWordIds, nextWord],
    pendingWordIds: restPending,
  };
}

export function updateProgressAfterAnswer(
  group: LearningGroupState,
  wordId: string,
  passed: boolean,
): LearningGroupState {
  const target = group.progressMap[wordId];
  if (!target) return group;

  const answeredIndex = group.activeWordIds.indexOf(wordId);

  const updatedTarget = applyAnswerToRound(
    {
      ...target,
      shownCount: target.shownCount + 1,
      lastSeenStep: group.stepCounter,
    },
    passed,
  );

  let nextGroup: LearningGroupState = {
    ...group,
    stepCounter: group.stepCounter + 1,
    lastWordId: wordId,
    progressMap: {
      ...group.progressMap,
      [wordId]: updatedTarget,
    },
  };

  let removedFromActive = false;
  if (updatedTarget.mastered) {
    removedFromActive = true;
    nextGroup = refillActivePool({
      ...nextGroup,
      activeWordIds: nextGroup.activeWordIds.filter((id) => id !== wordId),
      masteredWordIds: [...nextGroup.masteredWordIds, wordId],
    });
  }

  const activeLen = nextGroup.activeWordIds.length;
  if (!activeLen) {
    nextGroup.rotationCursor = 0;
    return nextGroup;
  }

  if (answeredIndex < 0) {
    nextGroup.rotationCursor = nextGroup.rotationCursor % activeLen;
    return nextGroup;
  }

  if (removedFromActive) {
    // Keep relative order stable: after removing a word, continue from its position.
    nextGroup.rotationCursor = answeredIndex % activeLen;
  } else {
    nextGroup.rotationCursor = (answeredIndex + 1) % activeLen;
  }

  return nextGroup;
}

export function isLearningGroupFinished(group: LearningGroupState): boolean {
  return group.masteredWordIds.length >= group.wordIds.length;
}
