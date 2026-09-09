import { getDb } from '../connection'

export function startSession(projectId: number | null, durationSec: number): { id: number } {
  return getDb()
    .prepare(
      'INSERT INTO sessions (project_id, started_at, duration_sec) VALUES (?, unixepoch(), ?) RETURNING id'
    )
    .get(projectId, durationSec) as { id: number }
}

export function completeSession(id: number): void {
  getDb()
    .prepare('UPDATE sessions SET completed = 1, ended_at = unixepoch() WHERE id = ?')
    .run(id)
}

export function abandonSession(id: number): void {
  getDb()
    .prepare('UPDATE sessions SET completed = 0, ended_at = unixepoch() WHERE id = ?')
    .run(id)
}
