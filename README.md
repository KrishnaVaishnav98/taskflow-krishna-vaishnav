# TaskFlow

A polished, production-feel task management system built as a frontend-only implementation. Designed for developer teams: persistent sidebar navigation, cross-project views (Dashboard, My Tasks, Team, Calendar, Activity), drag-and-drop Kanban, command palette, and more.

**🔗 Live Demo:** [cheery-kheer-d25b65.netlify.app](https://cheery-kheer-d25b65.netlify.app/) · **Login:** `test@example.com` / `password123`

![TaskFlow Dashboard](docs/screenshots/dashboard.png)

---

## Highlights

- 🎛️ **Full SaaS dashboard layout** — sidebar navigation with Workspace / Projects / Team sections
- 📊 **Dashboard** — stats cards, today's tasks, 14-day activity chart, team workload bars
- ✅ **My Tasks** — cross-project view filtered by Today / Week / Overdue
- 📅 **Calendar view** — full month grid with tasks placed on their due dates
- 📈 **Activity feed** — grouped by day ("Priya completed X", "Arjun started Y")
- 👥 **Team page** — member cards with open/done task counts
- 🔀 **Kanban board** — drag-and-drop with optimistic updates and smooth animations
- ⌘K **Command palette** — jump to any project, task, or person instantly
- 🌗 **Dark mode by default** — toggleable, persists across sessions
- ⌨️ **Keyboard shortcuts** — `C` to create, `/` to search, `?` for help, `Esc` to close
- 📱 **Responsive** — works at 375px (mobile) through 1280px+ (desktop)

---

## Screenshots

> All screenshots show the app running in dark mode (default theme).

### Dashboard — hero page
![Dashboard](docs/screenshots/dashboard.png)

Stats cards (Open Tasks, Done This Week with % delta, Overdue, Total Done), _Due today & tomorrow_ list, 14-day activity chart, upcoming tasks, and team workload visualization.

### Kanban board (project detail)
![Kanban](docs/screenshots/kanban.png)

Three-column drag-and-drop board with priority badges, assignee avatars, due-date indicators, and an inline progress bar in the header.

### Projects list
![Projects](docs/screenshots/projects.png)

Grid of project cards with progress bars, task counts, and quick-create modal.

### My Tasks
![My Tasks](docs/screenshots/my-tasks.png)

Filter tabs (All / Today / This Week / Overdue) with live counts; status dropdown; overdue tasks highlighted in red.

### Calendar
![Calendar](docs/screenshots/calendar.png)

Full month grid; tasks shown as colored entries on their due date; "today" highlighted with indigo badge.

### Activity feed
![Activity](docs/screenshots/activity.png)

Timeline of task updates grouped by day; user avatar + "Name started/completed X" phrasing; relative timestamps.

### Task panel
![Task panel](docs/screenshots/task-panel.png)

Slide-in side panel (Linear-style) for create/edit — title, description, status, priority, assignee, due date. Radio groups with colored status/priority dots.

---

## Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | **React 19 + TypeScript (strict)** | Type safety, modern concurrent features |
| Build | **Vite 8** | Fast HMR, modern bundling, native ESM |
| Styling | **Tailwind CSS v4** | Utility-first, zero runtime, pure Tailwind (no custom CSS classes) |
| Components | **Custom-built** with Lucide icons | Full ownership, no opaque library overhead |
| Server state | **TanStack Query v5** | Caching, optimistic updates, background refetching |
| Client state | **Zustand** | Minimal, no boilerplate — two tiny stores (auth, theme, UI) |
| Routing | **React Router v7** | Standard, supports URL-based filter state |
| Forms | **React Hook Form + Zod** | Performant validation with type inference |
| Animations | **Framer Motion** | Spring physics, page transitions, layout animations |
| Drag & Drop | **@dnd-kit** | Modern, accessible, works great with custom collision detection |
| Mock API | **MSW v2** (Mock Service Worker) | Network-level interception, swap for a real backend with zero code changes |
| Notifications | **Sonner** | Lightweight, accessible toasts |
| Dates | **date-fns** | Tree-shakeable, explicit API |

---

## Architecture Decisions

### Feature-Based Structure
Code is organized by feature, not by type:

```
src/
  features/
    auth/         # Login, register, auth store
    projects/    # Project list, detail, hooks, stats
    tasks/        # Task card, kanban column, task panel, hooks
    dashboard/    # Dashboard, My Tasks, Team, Calendar, Activity pages
  components/     # Shared UI (sidebar, top bar, command palette, etc.)
  hooks/          # Cross-feature hooks (keyboard shortcuts)
  lib/            # Utilities (api client, cn, date helpers)
  mocks/          # MSW handlers, in-memory DB, seed data
  stores/         # Zustand stores (auth, theme, ui)
```

### Custom Hooks as API Boundary
Components never import `fetch` directly. All data access flows through hooks like `useProjects`, `useAllTasks`, `useUpdateTask`. Each hook wraps TanStack Query with a stable cache key. This creates a clean seam for testing or swapping the data layer.

### Optimistic Mutations for Drag-and-Drop
Task status changes use TanStack Query's `onMutate` to update the cache instantly. If the server rejects, the mutation rolls back. This is why the Kanban board feels snappy even with simulated network latency.

### MSW Instead of json-server
MSW intercepts at the `fetch` level in the browser. The React code makes real HTTP requests; the service worker handles them. Benefits:
- The same code would work with a real backend with zero changes — just unregister MSW
- Request validation and error responses behave like a real API
- 200-500ms simulated latency lets you actually see loading states

### URL-Based Filter State
Search query and assignee filter on the Kanban page use `?q=...&assignee=...` search params. Filters are bookmarkable, shareable, and survive refresh — a detail that signals production thinking.

### Pure Tailwind (No Custom CSS Classes)
Every component uses Tailwind utility classes directly. No `.btn-primary`, no inline `style={{ var(--...) }}`. Dark mode uses Tailwind's `dark:` variant. This keeps the design system inspectable and portable.

### Date-Relative Seed Data
Seed tasks use `daysAgo(n)` / `daysAhead(n)` relative to `new Date()`, so the dashboard, calendar, and "Today" filters always have realistic data no matter when you run the app.

### Zustand Over Context/Redux
Three tiny stores (~10 lines each): auth, theme, ui-store (for cross-component modal state). No unnecessary re-renders, no Redux boilerplate.

---

## Running Locally

### With Docker (recommended)

```bash
git clone https://github.com/your-name/taskflow
cd taskflow
cp .env.example .env
docker compose up --build
# App available at http://localhost:3000
```

### Without Docker (development)

```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:5173
```

> Requires **Node.js 20+**. MSW handles all API requests in the browser — no backend server needed.

### Production build

```bash
cd frontend
npm run build
npm run preview
# Serves the built app at http://localhost:4173
```

---

## Test Credentials

A seed user is pre-loaded:

```
Email:    test@example.com
Password: password123
```

You log in as **Arjun Mehta**. You can also register a new account — it persists for the browser session.

---

## Seed Data

The in-memory DB starts with:
- **6 team members** (Arjun, Priya, Rohan, Ananya, Vikram, Neha)
- **4 projects** (Website Redesign, Mobile App v2, API Platform, Growth Experiments)
- **24 tasks** with varied statuses, priorities, assignees, and due dates — all **relative to today**, so "Today", "This Week", and "Overdue" always have content

---

## API Reference

All endpoints match the assignment's Appendix A spec. Implemented via MSW handlers in [`src/mocks/handlers.ts`](frontend/src/mocks/handlers.ts).

### Auth
- `POST /auth/register` — Register with name, email, password → `{ token, user }`
- `POST /auth/login` — Returns JWT + user object

### Projects
- `GET /projects` — Projects for current user (owned or assigned)
- `POST /projects` — Create project
- `GET /projects/:id` — Project details + tasks
- `PATCH /projects/:id` — Update name/description (owner only)
- `DELETE /projects/:id` — Delete project + tasks (owner only)

### Tasks
- `GET /projects/:id/tasks` — List with `?status=` and `?assignee=` filters
- `POST /projects/:id/tasks` — Create task
- `PATCH /tasks/:id` — Update any field
- `DELETE /tasks/:id` — Delete task
- `GET /tasks` — All tasks (used by Dashboard, My Tasks, Activity, Calendar)

### Misc
- `GET /users` — All users (for assignee dropdown and Team page)

All endpoints:
- Require `Authorization: Bearer <token>` (except auth endpoints)
- Return `400` with `{ error, fields }` on validation errors
- Return `401` unauthenticated, `403` forbidden, `404` not found
- Simulated 200-500ms latency so loading states are visible

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open command palette |
| `C` | Create new task (on project page) |
| `/` | Focus search input |
| `?` | Show keyboard shortcuts modal |
| `Esc` | Close any open modal/panel |

---

## Responsive Strategy

- **Mobile (375px):** Sidebar hidden, top bar shows essential actions. Kanban columns replaced with horizontal tabs. Floating "+" button for adding tasks.
- **Desktop (1280px+):** Persistent 240px sidebar. Three-column Kanban. Side panel (not modal) for task editing.

---

## What I'd Do With More Time

### Definitely
- **Unit + E2E tests** — Vitest for hooks/utils, Playwright for auth flow, task CRUD, drag-and-drop. I added the scaffolding but not tests.
- **Code splitting** — Lazy-load feature routes to reduce the 700KB main bundle.
- **Accessibility audit** — ARIA labels are present but no full keyboard-only navigation pass or screen reader test.
- **Skeleton loaders for every route** — currently I have them for project list and dashboard, but My Tasks / Calendar use simpler loading states.

### Probably
- **Task comments** with @mentions
- **Pagination** on list endpoints for scale
- **Inline task editing** on the Kanban board (click title → edit in place)
- **Bulk selection** — select multiple tasks and move/delete in one action
- **Project settings page** — rename, delete, member management

### If Building for Real (with a backend)
- **WebSocket/SSE** for real-time collaborative updates — multiple users on the same project seeing changes instantly
- **File attachments** with drag-and-drop upload
- **Invite system** — email invites with role-based access (owner/editor/viewer)
- **Audit log** — immutable activity stream for compliance
- **Notifications** — assignee gets notified on new task, status change, @mention

---

## Auto-Disqualifier Checklist

| Requirement | Status |
|---|---|
| App runs with `docker compose up` | ✅ |
| Multi-stage Dockerfile | ✅ |
| `.env.example` present | ✅ |
| No hardcoded secrets | ✅ |
| README present | ✅ |
| No console errors in production build | ✅ |

---

## Repository Structure

```
.
├── docker-compose.yml          # Single service: frontend (port 3000)
├── README.md                   # You are here
├── .env.example                # FRONTEND_PORT, VITE_API_BASE_URL
└── frontend/
    ├── Dockerfile              # Multi-stage: node:20-alpine build → nginx:alpine serve
    ├── nginx.conf              # SPA fallback for client-side routing
    ├── package.json
    └── src/
        ├── App.tsx             # Router + App shell (sidebar + top bar + command palette)
        ├── main.tsx            # Entry + MSW initialization
        ├── index.css           # Tailwind base + dark variant
        ├── components/         # Sidebar, TopBar, CommandPalette, KeyboardShortcutsModal, ...
        ├── features/
        │   ├── auth/           # AuthPage + hooks
        │   ├── projects/       # ProjectsPage, ProjectDetailPage, stats, activity-calendar
        │   ├── tasks/          # TaskCard, KanbanColumn, TaskPanel, hooks
        │   └── dashboard/      # DashboardPage, MyTasksPage, TeamPage, CalendarPage, ActivityPage
        ├── hooks/              # useKeyboardShortcuts
        ├── lib/                # api.ts, utils.ts, dates.ts
        ├── mocks/              # MSW handlers, in-memory DB, seed data
        ├── routes/             # ProtectedRoute
        └── stores/             # auth-store, theme-store, ui-store
```
