import { getDb } from '../connection'

export interface Settings {
  id: number
  focus_duration_sec: number
  short_break_sec: number
  long_break_sec: number
  sessions_per_round: number
}

export function getSettings(): Settings {
  return getDb().prepare('SELECT * FROM settings WHERE id = 1').get() as Settings
}

export function updateSettings(partial: Partial<Omit<Settings, 'id'>>): Settings {
  const db = getDb()
  const fields = Object.keys(partial) as (keyof typeof partial)[]
  if (fields.length === 0) return getSettings()

  const setClauses = fields.map((f) => `${f} = ?`).join(', ')
  const values = fields.map((f) => partial[f])

  db.prepare(`UPDATE settings SET ${setClauses} WHERE id = 1`).run(...values)
  return getSettings()
}
