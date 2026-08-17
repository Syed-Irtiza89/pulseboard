# Pulseboard

Interactive task and priority dashboard — a warm, ink-and-cream Kanban board for triaging work across **Backlog**, **Today**, **In Progress**, and **Done**.

Pulseboard is a single-page portfolio app: drag cards between columns, filter the noise, and keep a running pulse of what is open, overdue, or finished today. Everything lives in the browser via `localStorage`.

## Features

- Four-column Kanban with drag-and-drop (`@dnd-kit`)
- Create, edit, and delete tasks from a modal (or delete from a card)
- Fields: title, notes, category (Work / Personal / Learning / Health), priority P1–P4, due date
- Search across titles and notes; filter by category and priority
- Ink sidebar stats: total open, overdue, completed today, plus a short “needs attention” list
- Persistence under `localStorage` key `pulseboard.v1`
- Twelve realistic demo tasks on first visit (including overdue and completed-today examples)
- Responsive layout: horizontal board scroll on small screens; collapsing sidebar drawer

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- `lucide-react` icons
- Inter typeface

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build    # production bundle
npm run preview  # serve the built app
```

Clear `localStorage` key `pulseboard.v1` in DevTools if you want the demo seed again.
