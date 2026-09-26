import { getDb } from '../connection'

export interface PomodoroSession {
  id: number
  task_id: number
  started_at: number
  ended_at: number | null
  duration_sec: number
  completed: number
}

export function startSession(taskId: number, durationSec: number): { id: number } {
  return getDb()
    .prepare(
      'INSERT INTO pomodoro_sessions (task_id, started_at, duration_sec) VALUES (?, unixepoch(), ?) RETURNING id'
    )
    .get(taskId, durationSec) as { id: number }
}

export function completeSession(id: number): void {
  getDb()
    .prepare('UPDATE pomodoro_sessions SET completed = 1, ended_at = unixepoch() WHERE id = ?')
    .run(id)
}

export function abandonSession(id: number): void {
  getDb()
    .prepare('UPDATE pomodoro_sessions SET completed = 0, ended_at = unixepoch() WHERE id = ?')
    .run(id)
}

export function listTaskSessions(taskId: number): PomodoroSession[] {
  return getDb()
    .prepare('SELECT * FROM pomodoro_sessions WHERE task_id = ? ORDER BY started_at DESC LIMIT 20')
    .all(taskId) as PomodoroSession[]
}
