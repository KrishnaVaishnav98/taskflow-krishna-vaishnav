# Screenshot Capture Guide

The main README expects these filenames in this folder. Capture each at ~1440×900 (desktop) or ~375×812 (mobile) resolution. Dark mode is the default; switch to light mode for `light-mode.png`.

## Required files

| Filename | What to capture | URL path |
|---|---|---|
| `dashboard.png` | Dashboard page with stats, today's tasks, activity chart, team workload | `/` |
| `projects.png` | Projects grid with progress bars | `/projects` |
| `kanban.png` | Project detail with three-column Kanban board | `/projects/p-1-web` |
| `my-tasks.png` | My Tasks with filter tabs | `/my-tasks` |
| `calendar.png` | Full month calendar with tasks on dates | `/calendar` |
| `activity.png` | Activity feed timeline | `/activity` |
| `team.png` | Team member cards | `/team` |
| `command-palette.png` | Command palette overlay — press `⌘K` to open | any page |
| `task-panel.png` | Task edit side panel — click any task | `/projects/p-1-web` |
| `login.png` | Login page with animated left panel | `/login` |
| `light-mode.png` | Dashboard in light mode — click sun/moon in top bar | `/` |

## How to capture (macOS)

1. Start the app: `cd frontend && npm run dev`
2. Open `http://localhost:5173` in Chrome
3. Log in with `test@example.com` / `password123`
4. Press **Cmd+Shift+4** then **spacebar** → click the browser window to capture just the window
5. Rename the file from Desktop and move it here

## Tips

- Use Chrome DevTools' device toolbar to capture mobile screenshots at exactly 375×812
- Close DevTools before capturing desktop views
- For `command-palette.png`, type something like "design" in the search to show populated results
- For `task-panel.png`, open an in-progress task so you can see all fields populated
