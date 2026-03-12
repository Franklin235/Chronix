import db from "../client";

export type ArchiveSourceType = "task" | "event";

export interface ArchiveEntry {
  id: string;
  user_id: string;
  source_id: string;
  source_type: ArchiveSourceType;
  title: string;
  frequency: string | null;
  event_type: string | null;
  status: string;
  archived_at: string;
  synced: number;
}

export function getArchiveByUser(userId: string): ArchiveEntry[] {
  return db.getAllSync<ArchiveEntry>(
    `SELECT * FROM archive WHERE user_id = ? ORDER BY archived_at DESC`,
    [userId],
  );
}
