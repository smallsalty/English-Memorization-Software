import type { NotebookEntry } from "@/lib/types/notebook";
import type { StudySessionSnapshot } from "@/lib/types/learning";

export interface StudyProgressRepository {
  load(): StudySessionSnapshot | null;
  save(snapshot: StudySessionSnapshot): void;
  clear(): void;
}

export interface NotebookRepository {
  load(): NotebookEntry[];
  save(entries: NotebookEntry[]): void;
}
