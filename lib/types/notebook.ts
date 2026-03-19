import type { BookId } from "@/lib/types/books";
import type { VocabularyWord } from "@/lib/types/vocabulary";

export interface NotebookEntry {
  id: string;
  wordId: string;
  word: string;
  phonetic?: string;
  translation: string;
  sourceBook: BookId;
  addedAt: string;
  snapshot: VocabularyWord;
}
