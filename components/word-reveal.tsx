import { formatPhonetic } from "@/lib/domain/learning/prompts";
import type { VocabularyWord } from "@/lib/types/vocabulary";

interface WordRevealProps {
  word: VocabularyWord;
}

export function WordReveal({ word }: WordRevealProps) {
  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
      <div className="font-semibold text-slate-900">{word.word}</div>
      <div className="mt-1 text-muted">{formatPhonetic(word) || "（无音标）"}</div>
      <div className="mt-2 text-slate-800">{word.translations[0]?.text ?? "（暂无释义）"}</div>
      {word.phrases[0] ? (
        <div className="mt-2 text-slate-700">
          词组：{word.phrases[0].en}
          {word.phrases[0].zh ? ` - ${word.phrases[0].zh}` : ""}
        </div>
      ) : null}
      {word.sentences[0] ? (
        <div className="mt-2 text-slate-700">
          例句：{word.sentences[0].en}
          {word.sentences[0].zh ? ` / ${word.sentences[0].zh}` : ""}
        </div>
      ) : null}
    </div>
  );
}
