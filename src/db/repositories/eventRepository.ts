import * as Crypto from 'expo-crypto';
import db from '../client';

// ─── Types ────────────────────────────────────────────────
export type EventType     = 'birthday' | 'other';
export type EventCategory = 'travel' | 'pro' | 'unique' | 'annual';

export interface ChronixEvent {
  id:            string;
  user_id:       string;
  title:         string;
  type:          EventType;
  category:      EventCategory | null;
  event_date:    string;
  repeat_yearly: number;
  note:          string | null;
  synced:        number;
  created_at:    string;
  updated_at:    string;
}

const now = () => new Date().toISOString();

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

// ─── Lire tous les événements ─────────────────────────────
export function getEventsByUser(userId: string): ChronixEvent[] {
  return db.getAllSync<ChronixEvent>(
    `SELECT * FROM events WHERE user_id = ? ORDER BY event_date ASC`,
    [userId]
  );
}

// ─── Lire les anniversaires ───────────────────────────────
export function getBirthdays(userId: string): ChronixEvent[] {
  return db.getAllSync<ChronixEvent>(
    `SELECT * FROM events
     WHERE user_id = ? AND type = 'birthday'
     ORDER BY event_date ASC`,
    [userId]
  );
}

// ─── Lire les événements à venir ──────────────────────────
export function getUpcomingEvents(
  userId: string,
  limit = 5
): ChronixEvent[] {
  const today = new Date().toISOString().split('T')[0];
  return db.getAllSync<ChronixEvent>(
    `SELECT * FROM events
     WHERE user_id = ? AND event_date >= ?
     ORDER BY event_date ASC
     LIMIT ?`,
    [userId, today, limit]
  );
}

// ─── Créer un événement ───────────────────────────────────
export function createEvent(
  userId: string,
  data: {
    title:          string;
    type:           EventType;
    event_date:     string;
    category?:      EventCategory;
    repeat_yearly?: boolean;
    note?:          string;
  }
): ChronixEvent {
  const id = Crypto.randomUUID();
  const timestamp = now();

  db.runSync(
    `INSERT INTO events
      (id, user_id, title, type, category, event_date,
       repeat_yearly, note, synced, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    [
      id,
      userId,
      data.title,
      data.type,
      data.category ?? null,
      data.event_date,
      data.repeat_yearly ? 1 : 0,
      data.note ?? null,
      timestamp,
      timestamp,
    ]
  );

  addToSyncQueue('events', id, 'INSERT', { id, userId, ...data });

  return db.getFirstSync<ChronixEvent>(
    `SELECT * FROM events WHERE id = ?`,
    [id]
  )!;
}

// ─── Mettre à jour un événement ───────────────────────────
export function updateEvent(
  eventId: string,
  data: Partial<Pick<ChronixEvent, 'title' | 'event_date' | 'note' | 'category'>>
): void {
  const timestamp = now();
  const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
  const values = [...Object.values(data), timestamp, eventId];

  db.runSync(
    `UPDATE events SET ${fields}, synced = 0, updated_at = ? WHERE id = ?`,
    values
  );

  addToSyncQueue('events', eventId, 'UPDATE', data);
}

// ─── Supprimer un événement ───────────────────────────────
export function deleteEvent(eventId: string): void {
  db.runSync(`DELETE FROM events WHERE id = ?`, [eventId]);
  addToSyncQueue('events', eventId, 'DELETE', {});
}