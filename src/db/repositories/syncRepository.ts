import db from '../client';

export interface SyncQueueItem {
  id:         string;
  table_name: string;
  record_id:  string;
  operation:  'INSERT' | 'UPDATE' | 'DELETE';
  payload:    string;
  created_at: string;
}

// ─── Lire toute la file d'attente ─────────────────────────
export function getSyncQueue(): SyncQueueItem[] {
  return db.getAllSync<SyncQueueItem>(
    `SELECT * FROM sync_queue ORDER BY created_at ASC`
  );
}

// ─── Supprimer un item après sync réussie ─────────────────
export function removeSyncItem(id: string): void {
  db.runSync(`DELETE FROM sync_queue WHERE id = ?`, [id]);
}

// ─── Vider toute la file ──────────────────────────────────
export function clearSyncQueue(): void {
  db.runSync(`DELETE FROM sync_queue`);
}

// ─── Compter les items en attente ─────────────────────────
export function getSyncQueueCount(): number {
  const result = db.getFirstSync<{ count: number }>(
    `SELECT COUNT(*) as count FROM sync_queue`
  );
  return result?.count ?? 0;
}

// ─── Marquer les enregistrements comme synchronisés ───────
export function markAsSynced(
  tableName: string,
  recordId: string
): void {
  db.runSync(
    `UPDATE ${tableName} SET synced = 1 WHERE id = ?`,
    [recordId]
  );
}