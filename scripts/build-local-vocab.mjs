import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "data", "vocab");
const BASE =
  "https://cdn.jsdelivr.net/gh/KyleBing/english-vocabulary@master/json_original/json-full";

const BOOKS = [
  ["middle-school", "WaiYanSheChuZhong_1.json"],
  ["high-school", "BeiShiGaoZhong_1.json"],
  ["cet4", "CET4luan_1.json"],
  ["cet6", "CET6luan_1.json"],
  ["postgraduate", "KaoYanluan_1.json"],
  ["toefl", "TOEFL_3.json"],
  ["sat", "SAT_3.json"],
];

function normalizePhonetic(raw) {
  if (!raw) return undefined;
  const text = String(raw).replace(/^\/|\/$/g, "").trim();
  return text || undefined;
}

function adaptEntry(entry, sourceBook) {
  const rawWord = entry?.content?.word ?? {};
  const rawContent = rawWord?.content ?? {};
  const word = (rawWord.wordHead || entry.headWord || "").trim();
  const id = rawWord.wordId || `${sourceBook}-${word}-${entry.wordRank || 0}`;

  const translations = (rawContent.trans || [])
    .map((item) => ({
      pos: item?.pos,
      text: (item?.tranCn || "").trim(),
    }))
    .filter((x) => x.text.length > 0);

  const phrases = (rawContent.phrase?.phrases || [])
    .map((item) => ({
      en: (item?.pContent || "").trim(),
      zh: item?.pCn ? String(item.pCn).trim() : undefined,
    }))
    .filter((x) => x.en.length > 0);

  const sentences = (rawContent.sentence?.sentences || [])
    .map((item) => ({
      en: (item?.sContent || "").trim(),
      zh: item?.sCn ? String(item.sCn).trim() : undefined,
    }))
    .filter((x) => x.en.length > 0);

  return {
    id,
    word,
    sourceWordId: rawWord.wordId,
    sourceBook,
    rank: entry.wordRank,
    phonetic: {
      us: normalizePhonetic(rawContent.usphone),
      uk: normalizePhonetic(rawContent.ukphone),
      merged: normalizePhonetic(rawContent.phone),
    },
    translations: translations.length ? translations : [{ text: "（暂无释义）" }],
    phrases,
    sentences,
  };
}

function dedupeWords(words) {
  const seen = new Set();
  return words.filter((item) => {
    const key = String(item.word || "").toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  for (const [bookId, sourceFile] of BOOKS) {
    const url = `${BASE}/${sourceFile}`;
    let rawList = null;
    let lastErr = null;
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 120000);
        const res = await fetch(url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) {
          throw new Error(`status ${res.status}`);
        }
        rawList = await res.json();
        break;
      } catch (error) {
        lastErr = error;
        console.warn(`retry ${bookId} attempt ${attempt} failed`);
      }
    }
    if (!rawList) {
      throw new Error(`Fetch failed ${bookId}: ${String(lastErr)}`);
    }
    const adapted = dedupeWords(rawList.map((item) => adaptEntry(item, bookId)));
    const out = path.join(OUT_DIR, `${bookId}.json`);
    await writeFile(out, JSON.stringify(adapted));
    console.log(`built ${bookId}: ${adapted.length}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
