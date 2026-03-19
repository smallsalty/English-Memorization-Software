"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { pronunciationService } from "@/lib/services/pronunciation-service";
import { useStudyStore } from "@/lib/stores/study-store";
import { StudyPhase } from "@/lib/types/learning";

export default function SpellingPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [showPhonetic, setShowPhonetic] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | undefined>(undefined);

  const { phase, spelling, getCurrentSpellingWord, submitSpelling, hydrateFromStorage, loadBookWords, selectedBookId, sourceType, wordPool } =
    useStudyStore();

  useEffect(() => {
    void hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    if (selectedBookId && sourceType === "book" && wordPool.length === 0 && selectedBookId !== "notebook-review") {
      void loadBookWords(selectedBookId);
    }
  }, [selectedBookId, sourceType, wordPool.length, loadBookWords]);

  useEffect(() => {
    if (phase === StudyPhase.Learning) {
      router.replace("/learn");
    } else if (phase === StudyPhase.Completed) {
      router.replace("/completed");
    }
  }, [phase, router]);

  const currentWord = getCurrentSpellingWord();

  useEffect(() => {
    setInput("");
    setShowPhonetic(false);
    setFeedback(undefined);
  }, [currentWord?.id]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!currentWord) return;
    const result = submitSpelling(input);
    if (!result) return;

    if (result.isCorrect) {
      pronunciationService.speak(currentWord.word);
      setFeedback({ ok: true, text: `正确：${currentWord.translations[0]?.text ?? ""}` });
      setInput("");
      return;
    }

    setFeedback({
      ok: false,
      text: `错误，正确答案：${result.correctWord}（${currentWord.translations[0]?.text ?? ""}）`,
    });
    setInput("");
  };

  if (!currentWord || !spelling) {
    return (
      <main className="app-shell">
        <TopNav />
        <section className="card">
          <p className="text-sm text-muted">当前不在拼写阶段。</p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <TopNav />
      <section className="card">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>拼写进度：剩余 {spelling.queueWordIds.length} 词</span>
          <span>累计错误：{spelling.errorCount}</span>
        </div>

        <h1 className="text-lg font-semibold">根据中文拼写英文单词</h1>
        <p className="mt-3 text-2xl font-bold text-slate-900">{currentWord.translations[0]?.text ?? "（暂无释义）"}</p>

        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => setShowPhonetic((prev) => !prev)}
        >
          {showPhonetic ? "隐藏音标提示" : "查看音标提示"}
        </button>

        {showPhonetic ? (
          <p className="mt-2 text-sm text-muted">
            {currentWord.phonetic.uk ? `UK /${currentWord.phonetic.uk}/ ` : ""}
            {currentWord.phonetic.us ? `US /${currentWord.phonetic.us}/` : ""}
            {!currentWord.phonetic.uk && !currentWord.phonetic.us && currentWord.phonetic.merged
              ? `/${currentWord.phonetic.merged}/`
              : ""}
          </p>
        ) : null}

        <form className="mt-4" onSubmit={onSubmit}>
          <input
            type="text"
            value={input}
            autoFocus
            onChange={(event) => setInput(event.target.value)}
            className={`w-full rounded-lg border px-3 py-2 outline-none transition ${
              feedback && !feedback.ok ? "border-danger bg-red-50" : "border-slate-300 bg-white"
            }`}
            placeholder="输入英文单词"
          />
          <button type="submit" className="btn-primary mt-3">
            提交
          </button>
        </form>

        {feedback ? (
          <p className={`mt-4 text-sm ${feedback.ok ? "text-success" : "text-danger"}`}>{feedback.text}</p>
        ) : null}
      </section>
    </main>
  );
}
