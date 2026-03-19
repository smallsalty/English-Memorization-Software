"use client";

import { create } from "zustand";
import {
  createLearningGroup,
  isLearningGroupFinished,
  pickNextWordId,
  updateProgressAfterAnswer,
} from "@/lib/domain/learning/scheduler";
import { createSpellingState, isSpellingFinished, submitSpellingAnswer } from "@/lib/domain/spelling/queue";
import { LocalStudyProgressRepository } from "@/lib/storage/local-storage";
import {
  StudyPhase,
  type LearningGroupState,
  type SpellingState,
  type StudySessionSnapshot,
} from "@/lib/types/learning";
import type { BookId, CoreBookId } from "@/lib/types/books";
import type { VocabularyWord } from "@/lib/types/vocabulary";

const progressRepo = new LocalStudyProgressRepository();

function buildWordMap(words: VocabularyWord[]): Record<string, VocabularyWord> {
  return words.reduce<Record<string, VocabularyWord>>((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});
}

function toSnapshot(state: StudyStore): StudySessionSnapshot {
  return {
    selectedBookId: state.selectedBookId,
    sourceType: state.sourceType,
    studyBatchSize: state.studyBatchSize,
    phase: state.phase,
    currentGroup: state.currentGroup,
    spelling: state.spelling,
    customWords:
      state.sourceType === "notebook"
        ? state.wordPool.map((item) => ({
            id: item.id,
            word: item.word,
            sourceBook: item.sourceBook,
            translation: item.translations[0]?.text ?? "（暂无释义）",
            phonetic: item.phonetic.us || item.phonetic.uk || item.phonetic.merged,
          }))
        : undefined,
    checkpointAt: new Date().toISOString(),
  };
}

function fromSnapshotWords(snapshot: StudySessionSnapshot): VocabularyWord[] {
  if (!snapshot.customWords?.length) return [];
  return snapshot.customWords.map((item) => ({
    id: item.id,
    word: item.word,
    sourceBook: item.sourceBook as BookId,
    translations: [{ text: item.translation }],
    phonetic: {
      merged: item.phonetic,
    },
    phrases: [],
    sentences: [],
  }));
}

function normalizeSnapshotGroup(group?: LearningGroupState): LearningGroupState | undefined {
  if (!group) return undefined;
  return {
    ...group,
    rotationCursor: Number.isInteger(group.rotationCursor) ? group.rotationCursor : 0,
  };
}

interface LoadResult {
  ok: boolean;
  message?: string;
}

interface SpellingResult {
  isCorrect: boolean;
  submittedWord: string;
  correctWord: string;
  translation: string;
}

interface StudyStore {
  selectedBookId?: BookId;
  sourceType: "book" | "notebook";
  studyBatchSize: 5 | 10 | 20;
  phase: StudyPhase;
  loadingWords: boolean;
  error?: string;
  wordPool: VocabularyWord[];
  wordMap: Record<string, VocabularyWord>;
  currentGroup?: LearningGroupState;
  spelling?: SpellingState;
  bookCursor: number;
  hydrated: boolean;
  selectBook: (bookId: CoreBookId) => void;
  setStudyBatchSize: (size: 5 | 10 | 20) => void;
  hydrateFromStorage: () => Promise<void>;
  loadBookWords: (bookId: CoreBookId) => Promise<LoadResult>;
  startBookLearning: () => void;
  startNotebookLearning: (words: VocabularyWord[]) => void;
  getCurrentLearningWord: () => VocabularyWord | undefined;
  submitLearningAnswer: (passed: boolean) => void;
  getCurrentSpellingWord: () => VocabularyWord | undefined;
  submitSpelling: (input: string) => SpellingResult | undefined;
  resetSession: () => void;
}

export const useStudyStore = create<StudyStore>((set, get) => ({
  selectedBookId: undefined,
  sourceType: "book",
  studyBatchSize: 20,
  phase: StudyPhase.Idle,
  loadingWords: false,
  wordPool: [],
  wordMap: {},
  currentGroup: undefined,
  spelling: undefined,
  bookCursor: 0,
  hydrated: false,
  selectBook: (bookId) => {
    set({ selectedBookId: bookId, error: undefined, sourceType: "book" });
  },
  setStudyBatchSize: (size) => set({ studyBatchSize: size }),
  hydrateFromStorage: async () => {
    if (get().hydrated) return;
    const snapshot = progressRepo.load();
    if (!snapshot) {
      set({ hydrated: true });
      return;
    }

    const customWords = fromSnapshotWords(snapshot);
    set({
      selectedBookId: snapshot.selectedBookId as BookId | undefined,
      sourceType: snapshot.sourceType ?? "book",
      studyBatchSize: snapshot.studyBatchSize ?? 20,
      phase: snapshot.phase,
      currentGroup: normalizeSnapshotGroup(snapshot.currentGroup),
      spelling: snapshot.spelling,
      hydrated: true,
      wordPool: customWords.length ? customWords : get().wordPool,
      wordMap: customWords.length ? buildWordMap(customWords) : get().wordMap,
    });
  },
  loadBookWords: async (bookId) => {
    set({ loadingWords: true, error: undefined });
    try {
      const res = await fetch(`/api/books/${bookId}/words`, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`词库加载失败: ${res.status}`);
      }
      const data = (await res.json()) as { words: VocabularyWord[] };
      const map = buildWordMap(data.words);
      set({
        selectedBookId: bookId,
        sourceType: "book",
        wordPool: data.words,
        wordMap: map,
        loadingWords: false,
      });
      return { ok: true };
    } catch (error) {
      set({
        loadingWords: false,
        error: error instanceof Error ? error.message : "词库加载失败",
      });
      return { ok: false, message: "词库加载失败" };
    }
  },
  startBookLearning: () => {
    const state = get();
    if (!state.selectedBookId || state.sourceType !== "book" || !state.wordPool.length) return;

    const groupSize = state.studyBatchSize;
    const start = Math.min(state.bookCursor, Math.max(0, state.wordPool.length - groupSize));
    const candidates = state.wordPool.slice(start, start + groupSize);
    const group = createLearningGroup(
      candidates.map((item) => item.id),
      Math.floor(start / groupSize),
      groupSize,
    );

    set({
      phase: StudyPhase.Learning,
      currentGroup: group,
      spelling: undefined,
      error: undefined,
    });
    progressRepo.save(toSnapshot(get()));
  },
  startNotebookLearning: (words) => {
    if (!words.length) return;
    const groupSize = get().studyBatchSize;
    const subset = words.slice(0, groupSize);
    const group = createLearningGroup(
      subset.map((item) => item.id),
      0,
      groupSize,
    );
    set({
      selectedBookId: "notebook-review",
      sourceType: "notebook",
      wordPool: subset,
      wordMap: buildWordMap(subset),
      phase: StudyPhase.Learning,
      currentGroup: group,
      spelling: undefined,
      error: undefined,
    });
    progressRepo.save(toSnapshot(get()));
  },
  getCurrentLearningWord: () => {
    const state = get();
    if (!state.currentGroup) return undefined;
    const wordId = pickNextWordId(state.currentGroup);
    if (!wordId) return undefined;
    return state.wordMap[wordId];
  },
  submitLearningAnswer: (passed) => {
    const state = get();
    const group = state.currentGroup;
    if (!group) return;
    const currentWordId = pickNextWordId(group);
    if (!currentWordId) return;

    const nextGroup = updateProgressAfterAnswer(group, currentWordId, passed);
    const finished = isLearningGroupFinished(nextGroup);
    if (finished) {
      const spelling = createSpellingState(nextGroup.wordIds);
      set({
        currentGroup: nextGroup,
        phase: StudyPhase.Spelling,
        spelling,
      });
      progressRepo.save(toSnapshot(get()));
      return;
    }

    set({ currentGroup: nextGroup });
    progressRepo.save(toSnapshot(get()));
  },
  getCurrentSpellingWord: () => {
    const state = get();
    if (!state.spelling?.currentWordId) return undefined;
    return state.wordMap[state.spelling.currentWordId];
  },
  submitSpelling: (input) => {
    const state = get();
    const spelling = state.spelling;
    if (!spelling?.currentWordId) return undefined;
    const current = state.wordMap[spelling.currentWordId];
    if (!current) return undefined;

    const result = submitSpellingAnswer(spelling, spelling.currentWordId, input, current.word);
    const finished = isSpellingFinished(result.state);
    const payload: SpellingResult = {
      isCorrect: result.isCorrect,
      submittedWord: input,
      correctWord: current.word,
      translation: current.translations[0]?.text ?? "（暂无释义）",
    };

    if (finished) {
      set({
        spelling: result.state,
        phase: StudyPhase.Completed,
        bookCursor:
          state.sourceType === "book" ? state.bookCursor + state.studyBatchSize : state.bookCursor,
      });
      progressRepo.save(toSnapshot(get()));
      return payload;
    }

    set({ spelling: result.state });
    progressRepo.save(toSnapshot(get()));
    return payload;
  },
  resetSession: () => {
    const selectedBookId = get().selectedBookId;
    const sourceType = get().sourceType;
    set({
      phase: StudyPhase.Idle,
      currentGroup: undefined,
      spelling: undefined,
      error: undefined,
      selectedBookId: sourceType === "book" ? selectedBookId : undefined,
      sourceType: "book",
    });
    progressRepo.clear();
  },
}));
