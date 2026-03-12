import db from './client';

export function initDatabase(): void {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  // ── TABLE USERS ──────────────────────────────────────
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      avatar        TEXT,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL
    );
  `);

  // ── TABLE TASKS ──────────────────────────────────────
  db.execSync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      title         TEXT NOT NULL,
      frequency     TEXT NOT NULL CHECK(
                      frequency IN ('daily','weekly','monthly','yearly')
                    ),
      status        TEXT NOT NULL DEFAULT 'pending' CHECK(
                      status IN ('pending','done','failed','deferred')
                    ),
      scheduled_at  TEXT,
      completed_at  TEXT,
      note          TEXT,
      synced        INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // ── TABLE EVENTS ─────────────────────────────────────
  db.execSync(`
    CREATE TABLE IF NOT EXISTS events (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      title         TEXT NOT NULL,
      type          TEXT NOT NULL CHECK(
                      type IN ('birthday','other')
                    ),
      category      TEXT CHECK(
                      category IN ('travel','pro','unique','annual')
                    ),
      event_date    TEXT NOT NULL,
      repeat_yearly INTEGER NOT NULL DEFAULT 0,
      note          TEXT,
      synced        INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // ── TABLE ARCHIVE ─────────────────────────────────────
  db.execSync(`
    CREATE TABLE IF NOT EXISTS archive (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      source_id     TEXT NOT NULL,
      source_type   TEXT NOT NULL CHECK(
                      source_type IN ('task','event')
                    ),
      title         TEXT NOT NULL,
      frequency     TEXT,
      event_type    TEXT,
      status        TEXT NOT NULL,
      archived_at   TEXT NOT NULL,
      synced        INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // ── TABLE SYNC QUEUE ──────────────────────────────────
  db.execSync(`
    CREATE TABLE IF NOT EXISTS sync_queue (
      id            TEXT PRIMARY KEY,
      table_name    TEXT NOT NULL,
      record_id     TEXT NOT NULL,
      operation     TEXT NOT NULL CHECK(
                      operation IN ('INSERT','UPDATE','DELETE')
                    ),
      payload       TEXT NOT NULL,
      created_at    TEXT NOT NULL
    );
  `);

  console.log('✅ Base de données initialisée');
}