import type { LearningGroupState } from "@/lib/types/learning";

interface LearningProgressProps {
  group?: LearningGroupState;
}

export function LearningProgress({ group }: LearningProgressProps) {
  if (!group) return null;
  const done = group.masteredWordIds.length;
  const total = group.wordIds.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className="card mb-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{total}词大组进度：{done}/{total}</span>
        <span>活动池：{group.activeWordIds.length}/5</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
      </div>
    </section>
  );
}
