import type { SpellingState } from "@/lib/types/learning";

export interface SpellingSubmitResult {
  state: SpellingState;
  isCorrect: boolean;
}

export function createSpellingState(wordIds: string[]): SpellingState {
  return {
    queueWordIds: [...wordIds],
    masteredWordIds: [],
    currentWordId: wordIds[0],
    attempts: 0,
    errorCount: 0,
  };
}

export function submitSpellingAnswer(
  state: SpellingState,
  currentWordId: string,
  userInput: string,
  actualWord: string,
): SpellingSubmitResult {
  const normalizedInput = userInput.trim().toLowerCase();
  const normalizedWord = actualWord.trim().toLowerCase();
  const isCorrect = normalizedInput === normalizedWord;

  const queue = [...state.queueWordIds];
  if (queue[0] === currentWordId) {
    queue.shift();
  } else {
    const idx = queue.indexOf(currentWordId);
    if (idx >= 0) {
      queue.splice(idx, 1);
    }
  }

  const nextMastered = [...state.masteredWordIds];
  if (isCorrect) {
    nextMastered.push(currentWordId);
  } else {
    queue.push(currentWordId);
  }

  const nextState: SpellingState = {
    ...state,
    attempts: state.attempts + 1,
    errorCount: state.errorCount + (isCorrect ? 0 : 1),
    queueWordIds: queue,
    masteredWordIds: nextMastered,
    currentWordId: queue[0],
  };

  return {
    state: nextState,
    isCorrect,
  };
}

export function isSpellingFinished(state: SpellingState): boolean {
  return state.queueWordIds.length === 0;
}
