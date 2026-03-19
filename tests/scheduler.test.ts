import { describe, expect, it } from "vitest";
import { createLearningGroup, pickNextWordId, updateProgressAfterAnswer } from "@/lib/domain/learning/scheduler";
import { LearningRound } from "@/lib/types/learning";

function createWordIds(count: number): string[] {
  return Array.from({ length: count }, (_, idx) => `w-${idx + 1}`);
}

describe("learning scheduler", () => {
  it("initializes 20-word group with 5 active words", () => {
    const group = createLearningGroup(createWordIds(20), 0);
    expect(group.wordIds).toHaveLength(20);
    expect(group.activeWordIds).toHaveLength(5);
    expect(group.pendingWordIds).toHaveLength(15);
  });

  it("advances rounds and refills active pool only after round3 pass", () => {
    let group = createLearningGroup(createWordIds(20), 0);
    const first = group.activeWordIds[0];

    group = updateProgressAfterAnswer(group, first, true);
    expect(group.progressMap[first].round).toBe(LearningRound.Round2);
    expect(group.activeWordIds.includes(first)).toBe(true);

    group = updateProgressAfterAnswer(group, first, true);
    expect(group.progressMap[first].round).toBe(LearningRound.Round3);
    expect(group.activeWordIds.includes(first)).toBe(true);

    const activeBeforePass3 = [...group.activeWordIds];
    group = updateProgressAfterAnswer(group, first, true);

    expect(group.progressMap[first].mastered).toBe(true);
    expect(group.activeWordIds.includes(first)).toBe(false);
    expect(group.activeWordIds).toHaveLength(5);
    expect(group.pendingWordIds).toHaveLength(14);
    expect(group.activeWordIds).not.toEqual(activeBeforePass3);
  });

  it("avoids showing the same word repeatedly when alternatives exist", () => {
    let group = createLearningGroup(createWordIds(20), 0);
    const first = pickNextWordId(group);
    expect(first).toBeTruthy();
    if (!first) return;

    group = updateProgressAfterAnswer(group, first, false);
    const second = pickNextWordId(group);

    expect(second).toBeTruthy();
    expect(second).not.toBe(first);
  });
});
