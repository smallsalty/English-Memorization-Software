import { LearningRound, type WordProgress } from "@/lib/types/learning";

export function isRound1(round: LearningRound): boolean {
  return round === LearningRound.Round1;
}

export function isRound2(round: LearningRound): boolean {
  return round === LearningRound.Round2;
}

export function isRound3(round: LearningRound): boolean {
  return round === LearningRound.Round3;
}

export function advanceRound(progress: WordProgress): WordProgress {
  if (progress.round === LearningRound.Round1) {
    return { ...progress, round: LearningRound.Round2, lastResult: "pass" };
  }
  if (progress.round === LearningRound.Round2) {
    return { ...progress, round: LearningRound.Round3, lastResult: "pass" };
  }

  return { ...progress, mastered: true, lastResult: "pass" };
}

export function failCurrentRound(progress: WordProgress): WordProgress {
  return {
    ...progress,
    lastResult: "fail",
  };
}
