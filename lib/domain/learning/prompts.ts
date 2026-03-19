import type { VocabularyWord } from "@/lib/types/vocabulary";

export type Round2PromptType = "sentence" | "phrase" | "weak-hint";

export interface Round2Prompt {
  type: Round2PromptType;
  en: string;
}

export function buildRound2Prompt(word: VocabularyWord): Round2Prompt {
  if (word.sentences.length > 0) {
    const sentence = word.sentences[0];
    return {
      type: "sentence",
      en: sentence.en,
    };
  }

  if (word.phrases.length > 0) {
    const phrase = word.phrases[0];
    return {
      type: "phrase",
      en: phrase.en,
    };
  }

  return {
    type: "weak-hint",
    en: `Phonetic hint: ${word.phonetic.us || word.phonetic.uk || word.phonetic.merged || "(none)"}`,
  };
}

export function formatPhonetic(word: VocabularyWord): string {
  const pieces: string[] = [];
  if (word.phonetic.uk) pieces.push(`UK /${word.phonetic.uk}/`);
  if (word.phonetic.us) pieces.push(`US /${word.phonetic.us}/`);
  if (!pieces.length && word.phonetic.merged) {
    pieces.push(`/${word.phonetic.merged}/`);
  }
  return pieces.join("  ");
}
