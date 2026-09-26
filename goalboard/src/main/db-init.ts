import { app } from 'electron'
import Database from 'better-sqlite3'
import { join } from 'path'
import { initDb, closeDb as coreCloseDb } from '../../core/db/connection'

let initialized = false

export function ensureDbInitialized(): void {
  if (initialized) return
  const dbPath = join(app.getPath('userData'), 'goalboard.db')
  initDb(new Database(dbPath))
  initialized = true
}

export function closeDb(): void {
  coreCloseDb()
  initialized = false
}
