import type { NotebookEntry } from "@/lib/types/notebook";
import type { StudySessionSnapshot } from "@/lib/types/learning";

// Reserved for future Prisma/PostgreSQL + user auth integration.
export interface UserSessionSyncService {
  pullLatest(userId: string): Promise<StudySessionSnapshot | null>;
  pushLatest(userId: string, snapshot: StudySessionSnapshot): Promise<void>;
}

export interface UserNotebookSyncService {
  pullNotebook(userId: string): Promise<NotebookEntry[]>;
  pushNotebook(userId: string, entries: NotebookEntry[]): Promise<void>;
}
