import * as Crypto from 'expo-crypto';
import db from '../client';

// ─── Types ────────────────────────────────────────────────
export type TaskFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type TaskStatus    = 'pending' | 'done' | 'failed' | 'deferred';

export interface Task {
  id:           string;
  user_id:      string;
  title:        string;
  frequency:    TaskFrequency;
  status:       TaskStatus;
  scheduled_at: string | null;
  completed_at: string | null;
  note:         string | null;
  synced:       number;
  created_at:   string;
  updated_at:   string;
}

// ─── Helpers ──────────────────────────────────────────────
const now = () => new Date().toISOString();

// ─── Lire toutes les tâches d'un utilisateur ─────────────
export function getTasksByUser(userId: string): Task[] {
  return db.getAllSync<Task>(
    `SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
}

// ─── Lire les tâches par fréquence ───────────────────────
export function getTasksByFrequency(
  userId: string,
  frequency: TaskFrequency
): Task[] {
  return db.getAllSync<Task>(
    `SELECT * FROM tasks
     WHERE user_id = ? AND frequency = ?
     ORDER BY scheduled_at ASC`,
    [userId, frequency]
  );
}

// ─── Lire les tâches par statut ───────────────────────────
export function getTasksByStatus(
  userId: string,
  status: TaskStatus
): Task[] {
  return db.getAllSync<Task>(
    `SELECT * FROM tasks
     WHERE user_id = ? AND status = ?
     ORDER BY created_at DESC`,
    [userId, status]
  );
}

// ─── Créer une tâche ──────────────────────────────────────
export function createTask(
  userId: string,
  data: {
    title:        string;
    frequency:    TaskFrequency;
    scheduled_at?: string;
    note?:         string;
  }
): Task {
  const id = Crypto.randomUUID();
  const timestamp = now();

  db.runSync(
    `INSERT INTO tasks
      (id, user_id, title, frequency, status,
       scheduled_at, note, synced, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'pending', ?, ?, 0, ?, ?)`,
    [
      id,
      userId,
      data.title,
      data.frequency,
      data.scheduled_at ?? null,
      data.note ?? null,
      timestamp,
      timestamp,
    ]
  );

  // Ajouter à la file de synchronisation
  addToSyncQueue('tasks', id, 'INSERT', { id, userId, ...data });

  return db.getFirstSync<Task>(
    `SELECT * FROM tasks WHERE id = ?`,
    [id]
  )!;
}

// ─── Mettre à jour le statut ──────────────────────────────
export function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): void {
  const timestamp = now();
  const completed = status === 'done' ? timestamp : null;

  db.runSync(
    `UPDATE tasks
     SET status = ?, completed_at = ?, synced = 0, updated_at = ?
     WHERE id = ?`,
    [status, completed, timestamp, taskId]
  );

  addToSyncQueue('tasks', taskId, 'UPDATE', { status, completed_at: completed });
}

// ─── Mettre à jour une tâche ──────────────────────────────
export function updateTask(
  taskId: string,
  data: Partial<Pick<Task, 'title' | 'scheduled_at' | 'note' | 'frequency'>>
): void {
  const timestamp = now();
  const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
  const values = [...Object.values(data), timestamp, taskId];

  db.runSync(
    `UPDATE tasks SET ${fields}, synced = 0, updated_at = ? WHERE id = ?`,
    values
  );

  addToSyncQueue('tasks', taskId, 'UPDATE', data);
}

// ─── Supprimer une tâche ──────────────────────────────────
export function deleteTask(taskId: string): void {
  db.runSync(`DELETE FROM tasks WHERE id = ?`, [taskId]);
  addToSyncQueue('tasks', taskId, 'DELETE', {});
}

// ─── Statistiques ─────────────────────────────────────────
export function getTaskStats(userId: string): {
  total: number;
  done: number;
  pending: number;
  failed: number;
  deferred: number;
} {
  const result = db.getFirstSync<{
    total: number;
    done: number;
    pending: number;
    failed: number;
    deferred: number;
  }>(
    `SELECT
       COUNT(*)                                    AS total,
       SUM(CASE WHEN status='done'     THEN 1 ELSE 0 END) AS done,
       SUM(CASE WHEN status='pending'  THEN 1 ELSE 0 END) AS pending,
       SUM(CASE WHEN status='failed'   THEN 1 ELSE 0 END) AS failed,
       SUM(CASE WHEN status='deferred' THEN 1 ELSE 0 END) AS deferred
     FROM tasks WHERE user_id = ?`,
    [userId]
  );
  return result ?? { total: 0, done: 0, pending: 0, failed: 0, deferred: 0 };
}

// ─── Helper sync queue (import croisé évité) ──────────────
function addToSyncQueue(
  tableName: string,
  recordId: string,
  operation: 'INSERT' | 'UPDATE' | 'DELETE',
  payload: object
): void {
  const id = Crypto.randomUUID();
  db.runSync(
    `INSERT INTO sync_queue
      (id, table_name, record_id, operation, payload, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, tableName, recordId, operation, JSON.stringify(payload), now()]
  );
}