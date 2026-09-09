import Database from 'better-sqlite3'

export function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL UNIQUE,
      color      TEXT    NOT NULL DEFAULT '#6366f1',
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id   INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      started_at   INTEGER NOT NULL,
      ended_at     INTEGER,
      duration_sec INTEGER NOT NULL,
      completed    INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
      id                  INTEGER PRIMARY KEY CHECK (id = 1),
      focus_duration_sec  INTEGER NOT NULL DEFAULT 1500,
      short_break_sec     INTEGER NOT NULL DEFAULT 300,
      long_break_sec      INTEGER NOT NULL DEFAULT 900,
      sessions_per_round  INTEGER NOT NULL DEFAULT 4
    );

    INSERT OR IGNORE INTO settings (id) VALUES (1);

    CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions (started_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_project_id ON sessions (project_id);
  `)
}
