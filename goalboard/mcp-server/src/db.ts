import Database from 'better-sqlite3' // resolves against mcp-server/node_modules — plain Node ABI
import { join } from 'node:path'
import { homedir } from 'node:os'
import { initDb, getDb, closeDb } from '../../core/db/connection'

export { getDb, closeDb }

/** Replicates Electron's app.getPath('userData') convention for productName "goalboard". */
function resolveDefaultDbPath(): string {
  const home = homedir()
  if (process.platform === 'darwin') {
    return join(home, 'Library', 'Application Support', 'goalboard', 'goalboard.db')
  }
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA ?? join(home, 'AppData', 'Roaming')
    return join(appData, 'goalboard', 'goalboard.db')
  }
  const configHome = process.env.XDG_CONFIG_HOME ?? join(home, '.config')
  return join(configHome, 'goalboard', 'goalboard.db')
}

let initialized = false

export function ensureDbInitialized(): void {
  if (initialized) return
  const dbPath = process.env.GOALBOARD_DB_PATH ?? resolveDefaultDbPath()
  initDb(new Database(dbPath))
  initialized = true
}
