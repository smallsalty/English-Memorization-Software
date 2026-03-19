import { adaptRawList } from "@/lib/data/adapters/vocabulary-adapter";
import type { RawVocabularyEntry } from "@/lib/data/adapters/raw-types";
import { getBookDefinition, toRawFileUrl } from "@/lib/data/book-config";
import type { CoreBookId } from "@/lib/types/books";
import type { VocabularyWord } from "@/lib/types/vocabulary";

const wordCache = new Map<CoreBookId, VocabularyWord[]>();

async function fetchRawEntries(fileName: string): Promise<RawVocabularyEntry[]> {
  const res = await fetch(toRawFileUrl(fileName), {
    next: { revalidate: 86400 },
  });
  if (!res.ok) {
    throw new Error(`Fetch vocabulary failed: ${fileName} (${res.status})`);
  }
  return (await res.json()) as RawVocabularyEntry[];
}

function dedupeWords(words: VocabularyWord[]): VocabularyWord[] {
  const seen = new Set<string>();
  const result: VocabularyWord[] = [];

  for (const word of words) {
    const key = word.word.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(word);
  }

  return result;
}

export async function loadVocabularyByBook(bookId: CoreBookId): Promise<VocabularyWord[]> {
  const cached = wordCache.get(bookId);
  if (cached) {
    return cached;
  }

  const definition = getBookDefinition(bookId);
  const loadedList = await Promise.all(definition.sourceFiles.map((file) => fetchRawEntries(file)));
  const merged = loadedList.flatMap((entries) => adaptRawList(entries, bookId));
  const deduped = dedupeWords(merged);
  wordCache.set(bookId, deduped);
  return deduped;
}
