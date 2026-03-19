import type { VocabularyWord } from "@/lib/types/vocabulary";

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));

  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  return dp[m][n];
}

function prefixOverlap(a: string, b: string): number {
  const limit = Math.min(a.length, b.length);
  let count = 0;
  for (let i = 0; i < limit; i += 1) {
    if (a[i] !== b[i]) break;
    count += 1;
  }
  return count;
}

function scoreWordSimilarity(base: string, candidate: string): number {
  const normalizedBase = base.toLowerCase();
  const normalizedCandidate = candidate.toLowerCase();
  const editDistance = levenshtein(normalizedBase, normalizedCandidate);
  const lengthDiff = Math.abs(normalizedBase.length - normalizedCandidate.length);
  const prefixBonus = prefixOverlap(normalizedBase, normalizedCandidate);

  // Smaller score means more similar.
  return editDistance + lengthDiff - prefixBonus * 0.5;
}

function mainTranslation(word: VocabularyWord): string {
  return word.translations[0]?.text ?? "（暂无释义）";
}

export interface ChoiceOption {
  wordId: string;
  leadWord: string;
  text: string;
  correct: boolean;
}

export function buildRound1Options(
  currentWord: VocabularyWord,
  allWords: VocabularyWord[],
  optionCount = 4,
): ChoiceOption[] {
  const targetWord = currentWord.word.toLowerCase();
  const scored = allWords
    .filter((item) => item.id !== currentWord.id)
    .map((item) => ({
      item,
      score: scoreWordSimilarity(targetWord, item.word),
    }))
    .sort((a, b) => a.score - b.score);

  const picked: ChoiceOption[] = [
    {
      wordId: currentWord.id,
      leadWord: currentWord.word,
      text: mainTranslation(currentWord),
      correct: true,
    },
  ];

  for (const candidate of scored) {
    const translation = mainTranslation(candidate.item);
    if (picked.find((item) => item.text === translation)) {
      continue;
    }
    picked.push({
      wordId: candidate.item.id,
      leadWord: candidate.item.word,
      text: translation,
      correct: false,
    });
    if (picked.length >= optionCount) {
      break;
    }
  }

  const fallbackWords = allWords.filter((item) => item.id !== currentWord.id);
  let fallbackIdx = 0;
  while (picked.length < optionCount && fallbackIdx < fallbackWords.length) {
    const fallback = fallbackWords[fallbackIdx];
    const translation = mainTranslation(fallback);
    if (!picked.find((item) => item.text === translation)) {
      picked.push({
        wordId: fallback.id,
        leadWord: fallback.word,
        text: translation,
        correct: false,
      });
    }
    fallbackIdx += 1;
  }

  return picked.sort(() => Math.random() - 0.5);
}
