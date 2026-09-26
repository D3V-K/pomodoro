import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import * as z from 'zod/v4'
import { ensureDbInitialized } from './db'
import * as projects from '../../core/db/queries/projects'
import * as categories from '../../core/db/queries/categories'
import * as tasks from '../../core/db/queries/tasks'
import { getBoard } from '../../core/db/queries/board'
import { getWeeklyStats } from '../../core/db/queries/stats'

function json(data: unknown): { content: [{ type: 'text'; text: string }] } {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] }
}

function createServer(): McpServer {
  ensureDbInitialized()

  const server = new McpServer({ name: 'goalboard', version: '1.0.0' })

  server.registerTool(
    'list_projects',
    {
      description: 'List all goalboard projects (goal-tracking boards).',
      inputSchema: z.object({})
    },
    async () => json(projects.listProjects())
  )

  server.registerTool(
    'create_project',
    {
      description:
        'Create a new goalboard project — a board for one goal, e.g. a certification exam or a ' +
        'skill to learn.',
      inputSchema: z.object({
        name: z.string().min(1).describe('Project name, e.g. "AWS Solutions Architect Exam"'),
        color: z.string().optional().describe('Hex color for the project, e.g. "#6366f1"'),
        goal_description: z.string().optional().describe('What "done" looks like for this goal')
      })
    },
    async ({ name, color, goal_description }) =>
      json(projects.createProject(name, color ?? '#6366f1', goal_description ?? null))
  )

  server.registerTool(
    'update_project',
    {
      description: 'Update a project. Only pass the fields you want to change.',
      inputSchema: z.object({
        id: z.number().int(),
        name: z.string().min(1).optional(),
        color: z.string().optional(),
        goal_description: z.string().optional()
      })
    },
    async ({ id, name, color, goal_description }) => {
      const current = projects.listProjects().find((p) => p.id === id)
      if (!current) {
        return { content: [{ type: 'text', text: `No project with id ${id}` }], isError: true }
      }
      return json(
        projects.updateProject(
          id,
          name ?? current.name,
          color ?? current.color,
          goal_description ?? current.goal_description
        )
      )
    }
  )

  server.registerTool(
    'delete_project',
    {
      description: 'Delete a project and everything in it (categories, tasks, pomodoro sessions).',
      inputSchema: z.object({ id: z.number().int() })
    },
    async ({ id }) => {
      projects.deleteProject(id)
      return json({ deleted: id })
    }
  )

  server.registerTool(
    'get_board',
    {
      description:
        "Get a project's full board: its categories (columns) and each category's tasks, with " +
        'accumulated pomodoro time per task. Call this before adding things, to see what already exists.',
      inputSchema: z.object({ project_id: z.number().int() })
    },
    async ({ project_id }) => json(getBoard(project_id))
  )

  server.registerTool(
    'create_category',
    {
      description:
        'Create a category (a Trello-style column) inside a project, e.g. "Todo", "Studying", "Done". ' +
        'New tasks in a category are appended to the bottom of the column.',
      inputSchema: z.object({
        project_id: z.number().int(),
        name: z.string().min(1),
        timer_enabled: z
          .boolean()
          .optional()
          .describe('Whether tasks in this category get a pomodoro timer. Defaults to true.')
      })
    },
    async ({ project_id, name, timer_enabled }) =>
      json(categories.createCategory(project_id, name, timer_enabled ?? true))
  )

  server.registerTool(
    'update_category',
    {
      description:
        'Rename a category or toggle its pomodoro timer. Both fields are required — call get_board ' +
        'first if you need the current values.',
      inputSchema: z.object({
        id: z.number().int(),
        name: z.string().min(1),
        timer_enabled: z.boolean()
      })
    },
    async ({ id, name, timer_enabled }) => json(categories.updateCategory(id, name, timer_enabled))
  )

  server.registerTool(
    'delete_category',
    {
      description: 'Delete a category and all of its tasks.',
      inputSchema: z.object({ id: z.number().int() })
    },
    async ({ id }) => {
      categories.deleteCategory(id)
      return json({ deleted: id })
    }
  )

  server.registerTool(
    'create_task',
    {
      description: 'Create a task inside a category. Appended to the bottom of the column.',
      inputSchema: z.object({
        category_id: z.number().int(),
        title: z.string().min(1),
        notes: z.string().optional().describe('Optional details/description for the task')
      })
    },
    async ({ category_id, title, notes }) => {
      const created = tasks.createTask(category_id, title)
      return json(notes ? tasks.updateTask(created.id, title, notes) : created)
    }
  )

  server.registerTool(
    'update_task',
    {
      description:
        'Rename a task or replace its notes. Both fields are required — call get_board first if you ' +
        'need the current values.',
      inputSchema: z.object({
        id: z.number().int(),
        title: z.string().min(1),
        notes: z.string().optional()
      })
    },
    async ({ id, title, notes }) => json(tasks.updateTask(id, title, notes ?? null))
  )

  server.registerTool(
    'complete_task',
    {
      description: 'Mark a task finished.',
      inputSchema: z.object({ id: z.number().int() })
    },
    async ({ id }) => json(tasks.setTaskCompleted(id, true))
  )

  server.registerTool(
    'reopen_task',
    {
      description: 'Mark a previously-finished task as not finished.',
      inputSchema: z.object({ id: z.number().int() })
    },
    async ({ id }) => json(tasks.setTaskCompleted(id, false))
  )

  server.registerTool(
    'delete_task',
    {
      description: 'Delete a task.',
      inputSchema: z.object({ id: z.number().int() })
    },
    async ({ id }) => {
      tasks.deleteTask(id)
      return json({ deleted: id })
    }
  )

  server.registerTool(
    'get_weekly_stats',
    {
      description: 'Get pomodoro minutes logged per project per day for the last 7 days.',
      inputSchema: z.object({})
    },
    async () => json(getWeeklyStats())
  )

  return server
}

void serveStdio(createServer)
console.error('goalboard MCP server running on stdio')
