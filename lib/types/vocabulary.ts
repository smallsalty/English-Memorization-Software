import type { BookId } from "@/lib/types/books";

export interface VocabularyTranslation {
  pos?: string;
  text: string;
}

export interface VocabularyPhrase {
  en: string;
  zh?: string;
}

export interface VocabularySentence {
  en: string;
  zh?: string;
}

export interface VocabularyWord {
  id: string;
  word: string;
  phonetic: {
    us?: string;
    uk?: string;
    merged?: string;
  };
  translations: VocabularyTranslation[];
  phrases: VocabularyPhrase[];
  sentences: VocabularySentence[];
  sourceBook: BookId;
  sourceWordId?: string;
  rank?: number;
}
