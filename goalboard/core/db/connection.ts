import type Database from 'better-sqlite3'
import { runMigrations } from './migrations'

// Environment-agnostic: only a type-only import of better-sqlite3 above (erased at compile time,
// so this file causes no runtime module resolution of the native binary). Each consumer — the
// Electron app, the MCP server — constructs the real Database instance itself, in a file that
// physically lives inside that consumer's own package, so `better-sqlite3` resolves against that
// package's own node_modules (and thus its own ABI-matched native build). See db-init.ts /
// mcp-server/src/db.ts.

let db: InstanceType<typeof Database> | null = null

export function initDb(instance: InstanceType<typeof Database>): void {
  if (db) return
  db = instance
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  runMigrations(db)
}

export function getDb(): InstanceType<typeof Database> {
  if (!db) throw new Error('Database not initialized — call initDb() first')
  return db
}

export function closeDb(): void {
  db?.close()
  db = null
}
