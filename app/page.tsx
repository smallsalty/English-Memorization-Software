"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookSelector } from "@/components/book-selector";
import { TopNav } from "@/components/top-nav";
import { BOOK_DEFINITIONS } from "@/lib/data/book-config";
import { useNotebookStore } from "@/lib/stores/notebook-store";
import { useStudyStore } from "@/lib/stores/study-store";
import type { CoreBookId } from "@/lib/types/books";
import { StudyPhase } from "@/lib/types/learning";

export default function HomePage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const {
    selectedBookId,
    studyBatchSize,
    selectBook,
    setStudyBatchSize,
    loadBookWords,
    startBookLearning,
    hydrateFromStorage,
    phase,
    resetSession,
  } = useStudyStore();
  const { hydrate: hydrateNotebook, entries } = useNotebookStore();

  useEffect(() => {
    void hydrateFromStorage();
    hydrateNotebook();
  }, [hydrateFromStorage, hydrateNotebook]);

  const onStart = async () => {
    if (!selectedBookId || selectedBookId === "notebook-review") return;
    setBusy(true);
    const result = await loadBookWords(selectedBookId as CoreBookId);
    if (result.ok) {
      startBookLearning();
      router.push("/learn");
    }
    setBusy(false);
  };

  return (
    <main className="app-shell">
      <TopNav />
      <section className="card">
        <h1 className="text-2xl font-bold">英语单词背诵 MVP</h1>
        <p className="mt-2 text-sm text-muted">
          支持 20词大组 + 5词活动池 + 三轮记忆 + 拼写复习 + 生词本。
        </p>
      </section>

      <section className="mt-4">
        <h2 className="mb-3 text-lg font-semibold">1. 选择词书</h2>
        <BookSelector
          books={BOOK_DEFINITIONS}
          selectedBookId={selectedBookId}
          onSelect={(bookId) => selectBook(bookId)}
        />
      </section>

      <section className="mt-4 card">
        <h2 className="mb-3 text-lg font-semibold">2. 每轮学习单词个数</h2>
        <div className="flex gap-2">
          {[5, 10, 20].map((size) => (
            <button
              key={size}
              type="button"
              className={studyBatchSize === size ? "btn-primary" : "btn-secondary"}
              onClick={() => setStudyBatchSize(size as 5 | 10 | 20)}
            >
              {size}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={onStart} disabled={busy || !selectedBookId}>
          {busy ? "加载词库中..." : "开始学习"}
        </button>
        <Link className="btn-secondary" href="/notebook">
          生词本（{entries.length}）
        </Link>
        {phase !== StudyPhase.Idle ? (
          <>
            <Link className="btn-secondary" href={phase === StudyPhase.Spelling ? "/spelling" : "/learn"}>
              继续上次学习
            </Link>
            <button type="button" className="btn-danger" onClick={resetSession}>
              重置学习会话
            </button>
          </>
        ) : null}
      </section>
    </main>
  );
}
