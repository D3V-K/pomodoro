import Database from 'better-sqlite3'

export function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      name             TEXT    NOT NULL,
      color            TEXT    NOT NULL DEFAULT '#6366f1',
      goal_description TEXT,
      created_at       INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS categories (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id    INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      name          TEXT    NOT NULL,
      timer_enabled INTEGER NOT NULL DEFAULT 1,
      position      INTEGER NOT NULL DEFAULT 0,
      created_at    INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id  INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      title        TEXT    NOT NULL,
      notes        TEXT,
      position     INTEGER NOT NULL DEFAULT 0,
      completed_at INTEGER,
      created_at   INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS pomodoro_sessions (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id      INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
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

    CREATE INDEX IF NOT EXISTS idx_categories_project    ON categories (project_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_category         ON tasks (category_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_task          ON pomodoro_sessions (task_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_started_at    ON pomodoro_sessions (started_at);
  `)
}
