"use client";

import { create } from "zustand";
import { LocalNotebookRepository } from "@/lib/storage/local-storage";
import type { NotebookEntry } from "@/lib/types/notebook";
import type { VocabularyWord } from "@/lib/types/vocabulary";

const notebookRepo = new LocalNotebookRepository();

interface NotebookStore {
  entries: NotebookEntry[];
  hydrated: boolean;
  hydrate: () => void;
  addWord: (word: VocabularyWord) => void;
  removeWord: (entryId: string) => void;
}

function toNotebookEntry(word: VocabularyWord): NotebookEntry {
  return {
    id: `${word.id}-${Date.now()}`,
    wordId: word.id,
    word: word.word,
    phonetic: word.phonetic.us || word.phonetic.uk || word.phonetic.merged,
    translation: word.translations[0]?.text ?? "（暂无释义）",
    sourceBook: word.sourceBook,
    addedAt: new Date().toISOString(),
    snapshot: word,
  };
}

export const useNotebookStore = create<NotebookStore>((set, get) => ({
  entries: [],
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    const entries = notebookRepo.load();
    set({ entries, hydrated: true });
  },
  addWord: (word) => {
    const exists = get().entries.some((entry) => entry.wordId === word.id);
    if (exists) return;
    const next = [toNotebookEntry(word), ...get().entries];
    set({ entries: next });
    notebookRepo.save(next);
  },
  removeWord: (entryId) => {
    const next = get().entries.filter((item) => item.id !== entryId);
    set({ entries: next });
    notebookRepo.save(next);
  },
}));
