import { describe, expect, it } from "vitest";
import {
  createLearningGroup,
  pickNextWordId,
  updateProgressAfterAnswer,
} from "@/lib/domain/learning/scheduler";
import { LearningRound } from "@/lib/types/learning";

function createWordIds(count: number): string[] {
  return Array.from({ length: count }, (_, idx) => `w-${idx + 1}`);
}

describe("learning scheduler", () => {
  it("supports group sizes 5/10/20 with active pool up to 5", () => {
    const g5 = createLearningGroup(createWordIds(20), 0, 5);
    const g10 = createLearningGroup(createWordIds(20), 0, 10);
    const g20 = createLearningGroup(createWordIds(20), 0, 20);
    expect(g5.wordIds).toHaveLength(5);
    expect(g10.wordIds).toHaveLength(10);
    expect(g20.wordIds).toHaveLength(20);
    expect(g5.activeWordIds).toHaveLength(5);
    expect(g10.activeWordIds).toHaveLength(5);
    expect(g20.activeWordIds).toHaveLength(5);
  });

  it("rotates in fixed active order regardless of rounds", () => {
    let group = createLearningGroup(createWordIds(10), 0, 10);
    const first = pickNextWordId(group);
    expect(first).toBe("w-1");
    if (!first) return;
    group = updateProgressAfterAnswer(group, first, true); // w1 -> round2

    const second = pickNextWordId(group);
    expect(second).toBe("w-2");
    if (!second) return;
    group = updateProgressAfterAnswer(group, second, false); // w2 stays round1

    const third = pickNextWordId(group);
    expect(third).toBe("w-3");
  });

  it("round2/3 fail resets to round1", () => {
    let group = createLearningGroup(createWordIds(10), 0, 10);
    const first = group.activeWordIds[0];

    group = updateProgressAfterAnswer(group, first, true); // round2
    expect(group.progressMap[first].round).toBe(LearningRound.Round2);

    group = updateProgressAfterAnswer(group, first, false); // back to round1
    expect(group.progressMap[first].round).toBe(LearningRound.Round1);
  });

  it("removes only after round3 pass and appends refill at tail", () => {
    let group = createLearningGroup(createWordIds(8), 0, 8);
    const second = group.activeWordIds[1]; // w-2
    group = updateProgressAfterAnswer(group, "w-1", false); // cursor to w-2
    group = updateProgressAfterAnswer(group, second, true); // r2
    group = updateProgressAfterAnswer(group, second, true); // r3
    const before = [...group.activeWordIds];
    group = updateProgressAfterAnswer(group, second, true); // mastered and removed

    expect(group.progressMap[second].mastered).toBe(true);
    expect(group.activeWordIds.includes(second)).toBe(false);
    expect(group.activeWordIds).toHaveLength(5);
    expect(group.activeWordIds[group.activeWordIds.length - 1]).toBe("w-6");
    expect(group.activeWordIds.join("")).toBe("w-1w-3w-4w-5w-6");
    expect(pickNextWordId(group)).toBe("w-3");
    expect(group.activeWordIds).not.toEqual(before);
  });
});
