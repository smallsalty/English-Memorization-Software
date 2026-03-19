"use client";

import Link from "next/link";
import { TopNav } from "@/components/top-nav";
import { useStudyStore } from "@/lib/stores/study-store";

export default function CompletedPage() {
  const { currentGroup, spelling, sourceType, startBookLearning, phase, studyBatchSize } = useStudyStore();

  return (
    <main className="app-shell">
      <TopNav />
      <section className="card">
        <h1 className="text-2xl font-bold">本轮完成</h1>
        <p className="mt-2 text-sm text-muted">
          已完成当前 {studyBatchSize} 词的三轮学习与拼写复习。
        </p>

        <div className="mt-4 space-y-2 text-sm">
          <p>三轮通过：{currentGroup?.masteredWordIds.length ?? 0} / {currentGroup?.wordIds.length ?? 0}</p>
          <p>拼写总尝试：{spelling?.attempts ?? 0}</p>
          <p>拼写错误数：{spelling?.errorCount ?? 0}</p>
          <p>阶段状态：{phase}</p>
        </div>

        <div className="mt-5 flex gap-3">
          {sourceType === "book" ? (
            <button type="button" className="btn-primary" onClick={startBookLearning}>
              开始下一组{studyBatchSize}词
            </button>
          ) : null}
          <Link className="btn-secondary" href="/">
            返回首页
          </Link>
        </div>
      </section>
    </main>
  );
}
