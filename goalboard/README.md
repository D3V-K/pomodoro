# goalboard

A local Trello-style board with a built-in Pomodoro timer, for systemizing progress toward a goal
(learning a skill, studying for a certification, etc).

Projects contain **categories** (Trello-list style columns, each with drag-and-drop task cards).
Each category can opt in or out of pomodoro time tracking via its `timer_enabled` flag — a plain
"Todo" checklist column doesn't need a timer, while a "Studying" column does. Starting a pomodoro
on a task records a session against that task, and the Stats tab rolls sessions up by project.

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Project Setup

### Install

```bash
$ npm install
```

### Development

```bash
$ npm run dev
```

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```
