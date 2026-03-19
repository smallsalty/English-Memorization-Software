import type { VocabularyWord } from "@/lib/types/vocabulary";

export type Round2PromptType = "sentence" | "phrase" | "weak-hint";

export interface Round2Prompt {
  type: Round2PromptType;
  en: string;
  zh?: string;
}

export function buildRound2Prompt(word: VocabularyWord): Round2Prompt {
  if (word.sentences.length > 0) {
    const sentence = word.sentences[0];
    return {
      type: "sentence",
      en: sentence.en,
      zh: sentence.zh,
    };
  }

  if (word.phrases.length > 0) {
    const phrase = word.phrases[0];
    return {
      type: "phrase",
      en: phrase.en,
      zh: phrase.zh,
    };
  }

  return {
    type: "weak-hint",
    en: "无例句/词组，使用弱提示回忆",
    zh: word.phonetic.us || word.phonetic.uk || word.phonetic.merged || "（无音标）",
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
