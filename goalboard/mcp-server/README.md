# goalboard-mcp

A local [MCP](https://modelcontextprotocol.io) server that lets an AI agent (Claude Code, Codex
CLI) read and write goalboard projects, categories, and tasks directly — e.g. ask it to lay out a
study plan for a certification exam, and it can create the project, add categories, and populate
tasks for you.

It talks to the **same SQLite database file** the goalboard Electron app uses, via the shared
query layer in `../core/db`. It does not need the goalboard app window to be open.

## Setup

```sh
cd goalboard/mcp-server
npm install
```

Register it with whichever CLI you use (run from this directory, or substitute the absolute path):

```sh
# Claude Code
claude mcp add goalboard -- npm --prefix "$(pwd)" run start

# Codex CLI
codex mcp add goalboard -- npm --prefix "$(pwd)" run start
```

`npm --prefix <dir> run start` is used instead of a bare `npx tsx src/index.ts` so the launch
command works no matter what directory the host happens to spawn it from.

Then just ask, e.g. in a Claude Code or Codex CLI session:

> Create a goalboard project for the AWS Solutions Architect exam, with a "Todo" category (no
> timer) and a "Studying" category (with timer), and add a few starter tasks.

## Tools

| Tool | What it does |
|---|---|
| `list_projects` | List all projects |
| `create_project` | Create a project (`name`, optional `color`, `goal_description`) |
| `update_project` | Update a project — only pass the fields you're changing |
| `delete_project` | Delete a project and everything in it |
| `get_board` | Get a project's categories + tasks (with logged pomodoro time). Call this first before adding more, to see what's already there |
| `create_category` | Create a column in a project (`project_id`, `name`, optional `timer_enabled`, default `true`) |
| `update_category` | Rename a category / toggle its timer |
| `delete_category` | Delete a category and its tasks |
| `create_task` | Create a task in a category (`category_id`, `title`, optional `notes`) |
| `update_task` | Rename a task / replace its notes |
| `complete_task` / `reopen_task` | Mark a task finished / not finished |
| `delete_task` | Delete a task |
| `get_weekly_stats` | Pomodoro minutes logged per project per day, last 7 days |

## Database location

By default this resolves the same path the Electron app uses for its `userData` directory:

- macOS: `~/Library/Application Support/goalboard/goalboard.db`
- Linux: `$XDG_CONFIG_HOME/goalboard/goalboard.db` (usually `~/.config/goalboard/goalboard.db`)
- Windows: `%APPDATA%\goalboard\goalboard.db`

Override with the `GOALBOARD_DB_PATH` environment variable if you've moved it.

## If a host doesn't see the tools

Run the server by hand first, from this directory:

```sh
npm run start
```

It should print exactly one line to stderr (`goalboard MCP server running on stdio`) and then
hang, waiting on stdin — that's correct, it's waiting for a client. Anything else printed is the
bug. In particular, if you see a `NODE_MODULE_VERSION` mismatch error, `better-sqlite3` was built
for the wrong Node ABI — run `npm install` again from this directory (not from `goalboard/`, which
rebuilds its own copy for Electron's ABI instead).

Stop the manual run with `Ctrl+C`, then register it with your host as shown above.
