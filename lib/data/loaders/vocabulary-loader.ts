import { readFile } from "node:fs/promises";
import path from "node:path";
import type { CoreBookId } from "@/lib/types/books";
import type { VocabularyWord } from "@/lib/types/vocabulary";

const wordCache = new Map<CoreBookId, VocabularyWord[]>();

function getLocalPath(bookId: CoreBookId): string {
  return path.join(process.cwd(), "data", "vocab", `${bookId}.json`);
}

export async function loadVocabularyByBook(bookId: CoreBookId): Promise<VocabularyWord[]> {
  const cached = wordCache.get(bookId);
  if (cached) return cached;

  const filePath = getLocalPath(bookId);
  let raw: string;
  try {
    raw = await readFile(filePath, "utf8");
  } catch {
    throw new Error(`LOCAL_VOCAB_MISSING:${bookId}`);
  }

  try {
    const words = JSON.parse(raw) as VocabularyWord[];
    if (!Array.isArray(words)) {
      throw new Error("invalid json");
    }
    wordCache.set(bookId, words);
    return words;
  } catch {
    throw new Error(`LOCAL_VOCAB_CORRUPT:${bookId}`);
  }
}
