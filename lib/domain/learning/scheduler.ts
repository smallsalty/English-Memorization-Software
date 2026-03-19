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

export function createLearningGroup(wordIds: string[], groupIndex: number): LearningGroupState {
  const groupWordIds = wordIds.slice(0, DEFAULT_GROUP_SIZE);
  const activeWordIds = groupWordIds.slice(0, DEFAULT_ACTIVE_POOL_SIZE);
  const pendingWordIds = groupWordIds.slice(DEFAULT_ACTIVE_POOL_SIZE);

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
  };
}

interface SchedulableWord {
  id: string;
  progress: WordProgress;
  score: number;
}

function computeScheduleScore(
  progress: WordProgress,
  stepCounter: number,
  candidateWordId: string,
  lastWordId?: string,
): number {
  // Lower round has much higher priority than higher rounds.
  const roundPenalty = (progress.round - 1) * 100;
  const recencyGap = progress.lastSeenStep < 0 ? 999 : stepCounter - progress.lastSeenStep;
  const recencyPenalty = Math.max(0, 12 - recencyGap);
  const failBoost = progress.lastResult === "fail" ? -6 : 0;
  const exposurePenalty = progress.shownCount * 0.25;
  const repeatPenalty = lastWordId && candidateWordId === lastWordId ? 999 : 0;

  return roundPenalty + recencyPenalty + exposurePenalty + repeatPenalty + failBoost;
}

export function pickNextWordId(group: LearningGroupState): string | undefined {
  const candidates: SchedulableWord[] = group.activeWordIds
    .map((wordId) => {
      const progress = group.progressMap[wordId];
      return {
        id: wordId,
        progress,
        score: computeScheduleScore(progress, group.stepCounter, wordId, group.lastWordId),
      };
    })
    .filter((item) => !item.progress.mastered);

  if (!candidates.length) {
    return undefined;
  }

  candidates.sort((a, b) => a.score - b.score);
  return candidates[0]?.id;
}

function refillActivePool(group: LearningGroupState): LearningGroupState {
  if (group.activeWordIds.length >= DEFAULT_ACTIVE_POOL_SIZE || group.pendingWordIds.length === 0) {
    return group;
  }

  const nextId = group.pendingWordIds[0];
  return {
    ...group,
    activeWordIds: [...group.activeWordIds, nextId],
    pendingWordIds: group.pendingWordIds.slice(1),
  };
}

export function updateProgressAfterAnswer(
  group: LearningGroupState,
  wordId: string,
  passed: boolean,
): LearningGroupState {
  const target = group.progressMap[wordId];
  if (!target) {
    return group;
  }

  const nextProgress: WordProgress = {
    ...target,
    shownCount: target.shownCount + 1,
    lastSeenStep: group.stepCounter,
  };

  if (passed) {
    if (target.round === LearningRound.Round1) {
      nextProgress.round = LearningRound.Round2;
      nextProgress.lastResult = "pass";
    } else if (target.round === LearningRound.Round2) {
      nextProgress.round = LearningRound.Round3;
      nextProgress.lastResult = "pass";
    } else {
      nextProgress.mastered = true;
      nextProgress.lastResult = "pass";
    }
  } else {
    nextProgress.lastResult = "fail";
  }

  const nextGroup: LearningGroupState = {
    ...group,
    stepCounter: group.stepCounter + 1,
    lastWordId: wordId,
    progressMap: {
      ...group.progressMap,
      [wordId]: nextProgress,
    },
  };

  if (!nextProgress.mastered) {
    return nextGroup;
  }

  const activeWordIds = nextGroup.activeWordIds.filter((id) => id !== wordId);
  const masteredWordIds = [...nextGroup.masteredWordIds, wordId];
  return refillActivePool({
    ...nextGroup,
    activeWordIds,
    masteredWordIds,
  });
}

export function isLearningGroupFinished(group: LearningGroupState): boolean {
  return group.masteredWordIds.length >= group.wordIds.length;
}
