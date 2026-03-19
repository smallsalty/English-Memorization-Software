import type { BookId } from "@/lib/types/books";
import type { VocabularyWord } from "@/lib/types/vocabulary";
import type { RawVocabularyEntry } from "@/lib/data/adapters/raw-types";

function toMainTranslation(entry: RawVocabularyEntry): string {
  const trans = entry.content?.word?.content?.trans ?? [];
  const first = trans.find((item) => item.tranCn && item.tranCn.trim().length > 0)?.tranCn;
  return first?.trim() ?? "（暂无释义）";
}

function normalizePhonetic(raw?: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  return raw.replace(/^\/|\/$/g, "").trim() || undefined;
}

export function adaptRawEntryToWord(entry: RawVocabularyEntry, sourceBook: BookId): VocabularyWord {
  const rawWord = entry.content?.word;
  const rawContent = rawWord?.content;
  const headWord = rawWord?.wordHead?.trim() || entry.headWord?.trim() || "";
  const wordId = rawWord?.wordId || `${sourceBook}-${headWord}-${entry.wordRank ?? 0}`;

  const translations =
    rawContent?.trans?.map((item) => ({
      pos: item.pos,
      text: item.tranCn?.trim() || "（暂无释义）",
    })) ?? [];

  const phrases =
    rawContent?.phrase?.phrases
      ?.map((item) => ({
        en: item.pContent?.trim() || "",
        zh: item.pCn?.trim(),
      }))
      .filter((item) => item.en.length > 0) ?? [];

  const sentences =
    rawContent?.sentence?.sentences
      ?.map((item) => ({
        en: item.sContent?.trim() || "",
        zh: item.sCn?.trim(),
      }))
      .filter((item) => item.en.length > 0) ?? [];

  const us = normalizePhonetic(rawContent?.usphone);
  const uk = normalizePhonetic(rawContent?.ukphone);
  const merged = normalizePhonetic(rawContent?.phone);

  return {
    id: wordId,
    word: headWord,
    sourceWordId: rawWord?.wordId,
    sourceBook,
    rank: entry.wordRank,
    phonetic: {
      us,
      uk,
      merged,
    },
    translations: translations.length
      ? translations
      : [
          {
            text: toMainTranslation(entry),
          },
        ],
    phrases,
    sentences,
  };
}

export function adaptRawList(entries: RawVocabularyEntry[], sourceBook: BookId): VocabularyWord[] {
  return entries
    .map((item) => adaptRawEntryToWord(item, sourceBook))
    .filter((item) => item.word.trim().length > 0);
}
