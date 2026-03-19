import { describe, expect, it } from "vitest";
import { createSpellingState, isSpellingFinished, submitSpellingAnswer } from "@/lib/domain/spelling/queue";

describe("spelling queue", () => {
  it("moves incorrect word to queue tail", () => {
    let state = createSpellingState(["a", "b", "c"]);
    const result = submitSpellingAnswer(state, "a", "wrong", "apple");
    state = result.state;

    expect(result.isCorrect).toBe(false);
    expect(state.queueWordIds).toEqual(["b", "c", "a"]);
    expect(state.currentWordId).toBe("b");
  });

  it("marks correct spelling as mastered", () => {
    let state = createSpellingState(["a", "b"]);
    let result = submitSpellingAnswer(state, "a", "apple", "apple");
    state = result.state;
    expect(result.isCorrect).toBe(true);
    expect(state.masteredWordIds).toContain("a");
    expect(state.queueWordIds).toEqual(["b"]);

    result = submitSpellingAnswer(state, "b", "banana", "banana");
    state = result.state;
    expect(isSpellingFinished(state)).toBe(true);
  });
});
