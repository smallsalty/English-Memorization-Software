import type { NotebookRepository, StudyProgressRepository } from "@/lib/storage/contracts";
import type { StudySessionSnapshot } from "@/lib/types/learning";
import type { NotebookEntry } from "@/lib/types/notebook";

const STUDY_PROGRESS_KEY = "memorization.study.progress.v1";
const NOTEBOOK_KEY = "memorization.notebook.v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export class LocalStudyProgressRepository implements StudyProgressRepository {
  load(): StudySessionSnapshot | null {
    if (!isBrowser()) return null;
    return safeParse<StudySessionSnapshot>(window.localStorage.getItem(STUDY_PROGRESS_KEY));
  }

  save(snapshot: StudySessionSnapshot): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(STUDY_PROGRESS_KEY, JSON.stringify(snapshot));
  }

  clear(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(STUDY_PROGRESS_KEY);
  }
}

export class LocalNotebookRepository implements NotebookRepository {
  load(): NotebookEntry[] {
    if (!isBrowser()) return [];
    return safeParse<NotebookEntry[]>(window.localStorage.getItem(NOTEBOOK_KEY)) ?? [];
  }

  save(entries: NotebookEntry[]): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(entries));
  }
}
