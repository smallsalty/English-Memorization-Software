"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { useNotebookStore } from "@/lib/stores/notebook-store";
import { useStudyStore } from "@/lib/stores/study-store";

export default function NotebookPage() {
  const router = useRouter();
  const { entries, hydrate, removeWord } = useNotebookStore();
  const { startNotebookLearning } = useStudyStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <main className="app-shell">
      <TopNav />
      <section className="card">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">生词本</h1>
          <button
            type="button"
            className="btn-primary"
            disabled={!entries.length}
            onClick={() => {
              startNotebookLearning(entries.map((item) => item.snapshot));
              router.push("/learn");
            }}
          >
            从生词本开始复习
          </button>
        </div>

        {!entries.length ? <p className="text-sm text-muted">生词本为空。</p> : null}

        <div className="space-y-3">
          {entries.map((entry) => (
            <div key={entry.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">{entry.word}</div>
                  <div className="text-sm text-muted">{entry.phonetic ? `/${entry.phonetic}/` : "（无音标）"}</div>
                  <div className="mt-1 text-sm">{entry.translation}</div>
                  <div className="mt-1 text-xs text-muted">来源：{entry.sourceBook}</div>
                </div>
                <button type="button" className="btn-danger" onClick={() => removeWord(entry.id)}>
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
