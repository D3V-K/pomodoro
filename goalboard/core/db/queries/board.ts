import { getDb } from '../connection'
import type { Category } from './categories'
import type { Task } from './tasks'

export interface BoardTask extends Task {
  total_seconds: number
}

export interface BoardCategory extends Category {
  tasks: BoardTask[]
}

/** One aggregate read of a project's full board: categories + tasks + accumulated pomodoro time. */
export function getBoard(projectId: number): BoardCategory[] {
  const db = getDb()

  const categories = db
    .prepare('SELECT * FROM categories WHERE project_id = ? ORDER BY position ASC')
    .all(projectId) as Category[]

  const tasks = db
    .prepare(
      `SELECT
        t.*,
        COALESCE((
          SELECT SUM(s.duration_sec) FROM pomodoro_sessions s
          WHERE s.task_id = t.id AND s.completed = 1
        ), 0) AS total_seconds
      FROM tasks t
      WHERE t.category_id IN (SELECT id FROM categories WHERE project_id = ?)
      ORDER BY t.position ASC`
    )
    .all(projectId) as BoardTask[]

  const tasksByCategory = new Map<number, BoardTask[]>()
  for (const task of tasks) {
    const list = tasksByCategory.get(task.category_id) ?? []
    list.push(task)
    tasksByCategory.set(task.category_id, list)
  }

  return categories.map((category) => ({
    ...category,
    tasks: tasksByCategory.get(category.id) ?? []
  }))
}
