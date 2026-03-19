export enum StudyPhase {
  Idle = "IDLE",
  Learning = "LEARNING",
  Spelling = "SPELLING",
  Completed = "COMPLETED",
}

export enum LearningRound {
  Round1 = 1,
  Round2 = 2,
  Round3 = 3,
}

export type AnswerResult = "pass" | "fail";

export interface WordProgress {
  wordId: string;
  round: LearningRound;
  mastered: boolean;
  shownCount: number;
  lastSeenStep: number;
  lastResult?: AnswerResult;
}

export interface LearningGroupState {
  groupId: string;
  wordIds: string[];
  activeWordIds: string[];
  pendingWordIds: string[];
  masteredWordIds: string[];
  progressMap: Record<string, WordProgress>;
  stepCounter: number;
  lastWordId?: string;
}

export interface SpellingState {
  queueWordIds: string[];
  masteredWordIds: string[];
  currentWordId?: string;
  attempts: number;
  errorCount: number;
}

export interface StudySessionSnapshot {
  selectedBookId?: string;
  sourceType?: "book" | "notebook";
  phase: StudyPhase;
  currentGroup?: LearningGroupState;
  spelling?: SpellingState;
  customWords?: Array<{
    id: string;
    word: string;
    sourceBook: string;
    translation: string;
    phonetic?: string;
  }>;
  checkpointAt?: string;
}
