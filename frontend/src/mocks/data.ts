import type { User, Project, Task } from '@/types'
import { format, addDays, subDays } from 'date-fns'

// ── Relative date helpers (so seed data always aligns with "today") ──
const today = new Date()
const dayOnly = (d: Date) => format(d, 'yyyy-MM-dd')
const iso = (d: Date) => d.toISOString()
const daysAgo = (n: number) => subDays(today, n)
const daysAhead = (n: number) => addDays(today, n)

// ── Users ────────────────────────────────────────────────
export const SEED_USER: User & { password: string } = {
  id: 'u-1-arjun',
  name: 'Arjun Mehta',
  email: 'test@example.com',
  password: 'password123',
}

export const SEED_USER_2: User & { password: string } = {
  id: 'u-2-priya',
  name: 'Priya Sharma',
  email: 'priya@example.com',
  password: 'password123',
}

export const SEED_USER_3: User & { password: string } = {
  id: 'u-3-rohan',
  name: 'Rohan Kapoor',
  email: 'rohan@example.com',
  password: 'password123',
}

export const SEED_USER_4: User & { password: string } = {
  id: 'u-4-ananya',
  name: 'Ananya Iyer',
  email: 'ananya@example.com',
  password: 'password123',
}

export const SEED_USER_5: User & { password: string } = {
  id: 'u-5-vikram',
  name: 'Vikram Reddy',
  email: 'vikram@example.com',
  password: 'password123',
}

export const SEED_USER_6: User & { password: string } = {
  id: 'u-6-neha',
  name: 'Neha Gupta',
  email: 'neha@example.com',
  password: 'password123',
}

export const SEED_USERS = [SEED_USER, SEED_USER_2, SEED_USER_3, SEED_USER_4, SEED_USER_5, SEED_USER_6]

// ── Projects ─────────────────────────────────────────────
export const SEED_PROJECT: Project = {
  id: 'p-1-web',
  name: 'Website Redesign',
  description: 'Q2 initiative to modernize the company website with a fresh design system and improved performance.',
  owner_id: SEED_USER.id,
  created_at: iso(daysAgo(20)),
}

export const SEED_PROJECT_2: Project = {
  id: 'p-2-mobile',
  name: 'Mobile App v2',
  description: 'Major update with new navigation architecture, offline-first sync, and improved accessibility.',
  owner_id: SEED_USER.id,
  created_at: iso(daysAgo(14)),
}

export const SEED_PROJECT_3: Project = {
  id: 'p-3-api',
  name: 'API Platform',
  description: 'Public developer API v3 — rate limiting, webhooks, OAuth 2.0, and comprehensive documentation.',
  owner_id: SEED_USER_2.id,
  created_at: iso(daysAgo(25)),
}

export const SEED_PROJECT_4: Project = {
  id: 'p-4-growth',
  name: 'Growth Experiments',
  description: 'A/B testing infrastructure, onboarding flow redesign, and activation metrics dashboard.',
  owner_id: SEED_USER_3.id,
  created_at: iso(daysAgo(10)),
}

export const SEED_PROJECTS = [SEED_PROJECT, SEED_PROJECT_2, SEED_PROJECT_3, SEED_PROJECT_4]

// ── Tasks — dates are relative to today ──────────────────
// Arjun is the logged-in user (SEED_USER), so he gets tasks due TODAY, TOMORROW, this week, and overdue
// to populate dashboard, my-tasks, calendar, and activity feed correctly.
export const SEED_TASKS: Task[] = [
  // ── Website Redesign ──
  {
    id: 't-1', title: 'Design homepage mockups',
    description: 'High-fidelity mockups for hero, features grid, and testimonials section.',
    status: 'done', priority: 'high',
    project_id: SEED_PROJECT.id, assignee_id: SEED_USER.id,
    due_date: dayOnly(daysAgo(7)), created_at: iso(daysAgo(18)), updated_at: iso(daysAgo(8)),
  },
  {
    id: 't-2', title: 'Implement responsive navigation',
    description: 'Build nav with mobile hamburger, desktop mega-menu, and keyboard navigation.',
    status: 'in_progress', priority: 'high',
    project_id: SEED_PROJECT.id, assignee_id: SEED_USER_2.id,
    due_date: dayOnly(daysAhead(3)), created_at: iso(daysAgo(11)), updated_at: iso(daysAgo(2)),
  },
  {
    id: 't-3', title: 'Set up CI/CD pipeline',
    description: 'GitHub Actions for automated testing, linting, and deployment to staging.',
    status: 'todo', priority: 'medium',
    project_id: SEED_PROJECT.id, assignee_id: SEED_USER_3.id,
    due_date: dayOnly(daysAhead(7)), created_at: iso(daysAgo(10)), updated_at: iso(daysAgo(10)),
  },
  {
    id: 't-4', title: 'Write API documentation',
    description: 'Document all REST endpoints with request/response examples using OpenAPI spec.',
    status: 'in_progress', priority: 'medium',
    project_id: SEED_PROJECT.id, assignee_id: SEED_USER.id,  // Arjun: TODAY
    due_date: dayOnly(today), created_at: iso(daysAgo(9)), updated_at: iso(daysAgo(1)),
  },
  {
    id: 't-5', title: 'Optimize image loading',
    description: 'Implement lazy loading and WebP conversion for all marketing images.',
    status: 'done', priority: 'medium',
    project_id: SEED_PROJECT.id, assignee_id: SEED_USER_4.id,
    due_date: dayOnly(daysAgo(4)), created_at: iso(daysAgo(14)), updated_at: iso(daysAgo(5)),
  },
  {
    id: 't-6', title: 'Accessibility audit',
    description: 'Run WAVE and axe on all pages, fix WCAG AA violations.',
    status: 'done', priority: 'high',
    project_id: SEED_PROJECT.id, assignee_id: SEED_USER_5.id,
    due_date: dayOnly(daysAgo(3)), created_at: iso(daysAgo(12)), updated_at: iso(daysAgo(3)),
  },

  // ── Mobile App v2 ──
  {
    id: 't-7', title: 'Design app icon and splash screen',
    description: 'Create new app icon following Material Design guidelines, animated splash.',
    status: 'in_progress', priority: 'medium',
    project_id: SEED_PROJECT_2.id, assignee_id: SEED_USER.id,  // Arjun: TOMORROW
    due_date: dayOnly(daysAhead(1)), created_at: iso(daysAgo(9)), updated_at: iso(daysAgo(1)),
  },
  {
    id: 't-8', title: 'Implement offline data sync',
    description: 'Background sync with conflict resolution for offline-first experience.',
    status: 'todo', priority: 'high',
    project_id: SEED_PROJECT_2.id, assignee_id: SEED_USER_2.id,
    due_date: dayOnly(daysAhead(10)), created_at: iso(daysAgo(9)), updated_at: iso(daysAgo(9)),
  },
  {
    id: 't-9', title: 'Push notification setup',
    description: 'Integrate FCM for Android and APNs for iOS with topic-based subscriptions.',
    status: 'in_progress', priority: 'medium',
    project_id: SEED_PROJECT_2.id, assignee_id: SEED_USER_6.id,
    due_date: dayOnly(daysAhead(2)), created_at: iso(daysAgo(7)), updated_at: iso(today),
  },
  {
    id: 't-10', title: 'Biometric authentication',
    description: 'Add FaceID/TouchID and Android BiometricPrompt for secure login.',
    status: 'done', priority: 'medium',
    project_id: SEED_PROJECT_2.id, assignee_id: SEED_USER_3.id,
    due_date: dayOnly(daysAgo(1)), created_at: iso(daysAgo(11)), updated_at: iso(daysAgo(1)),
  },
  {
    id: 't-11', title: 'Crash reporting integration',
    description: 'Wire up Sentry with source maps and user context.',
    status: 'done', priority: 'low',
    project_id: SEED_PROJECT_2.id, assignee_id: SEED_USER_4.id,
    due_date: dayOnly(daysAgo(4)), created_at: iso(daysAgo(12)), updated_at: iso(daysAgo(5)),
  },
  {
    id: 't-12', title: 'Build onboarding flow',
    description: 'Three-screen tutorial with swipeable carousel and progress indicators.',
    status: 'todo', priority: 'high',
    project_id: SEED_PROJECT_2.id, assignee_id: SEED_USER.id,  // Arjun: this week
    due_date: dayOnly(daysAhead(4)), created_at: iso(daysAgo(6)), updated_at: iso(daysAgo(6)),
  },

  // ── API Platform ──
  {
    id: 't-13', title: 'Rate limiting implementation',
    description: 'Token bucket algorithm with Redis for per-client rate limits.',
    status: 'in_progress', priority: 'high',
    project_id: SEED_PROJECT_3.id, assignee_id: SEED_USER_5.id,
    due_date: dayOnly(daysAhead(5)), created_at: iso(daysAgo(10)), updated_at: iso(daysAgo(1)),
  },
  {
    id: 't-14', title: 'Webhook delivery system',
    description: 'Exponential backoff retries, signature verification, delivery logs.',
    status: 'todo', priority: 'high',
    project_id: SEED_PROJECT_3.id, assignee_id: SEED_USER_2.id,
    due_date: dayOnly(daysAhead(11)), created_at: iso(daysAgo(8)), updated_at: iso(daysAgo(8)),
  },
  {
    id: 't-15', title: 'OAuth 2.0 flow',
    description: 'Authorization code grant with PKCE, refresh tokens, scope management.',
    status: 'done', priority: 'high',
    project_id: SEED_PROJECT_3.id, assignee_id: SEED_USER_6.id,
    due_date: dayOnly(daysAgo(2)), created_at: iso(daysAgo(18)), updated_at: iso(daysAgo(2)),
  },
  {
    id: 't-16', title: 'API docs site',
    description: 'Docusaurus setup with interactive API explorer and code samples.',
    status: 'in_progress', priority: 'medium',
    project_id: SEED_PROJECT_3.id, assignee_id: SEED_USER_4.id,
    due_date: dayOnly(daysAhead(6)), created_at: iso(daysAgo(7)), updated_at: iso(daysAgo(2)),
  },
  {
    id: 't-17', title: 'Pagination standards',
    description: 'Cursor-based pagination for list endpoints with consistent envelope.',
    status: 'done', priority: 'medium',
    project_id: SEED_PROJECT_3.id, assignee_id: SEED_USER.id,  // Arjun: done recently
    due_date: dayOnly(daysAgo(5)), created_at: iso(daysAgo(15)), updated_at: iso(daysAgo(6)),
  },
  {
    id: 't-18', title: 'SDK generation pipeline',
    description: 'Auto-generate TypeScript, Python, and Go SDKs from OpenAPI spec.',
    status: 'todo', priority: 'low',
    project_id: SEED_PROJECT_3.id, assignee_id: SEED_USER.id,  // Arjun: overdue
    due_date: dayOnly(daysAgo(2)), created_at: iso(daysAgo(4)), updated_at: iso(daysAgo(4)),
  },

  // ── Growth Experiments ──
  {
    id: 't-19', title: 'A/B test framework',
    description: 'Feature flag service with percentage rollouts and user targeting.',
    status: 'in_progress', priority: 'high',
    project_id: SEED_PROJECT_4.id, assignee_id: SEED_USER_3.id,
    due_date: dayOnly(daysAhead(8)), created_at: iso(daysAgo(8)), updated_at: iso(today),
  },
  {
    id: 't-20', title: 'Onboarding funnel analysis',
    description: 'Track drop-off at each step, surface insights in product dashboard.',
    status: 'todo', priority: 'medium',
    project_id: SEED_PROJECT_4.id, assignee_id: SEED_USER_4.id,
    due_date: dayOnly(daysAhead(12)), created_at: iso(daysAgo(6)), updated_at: iso(daysAgo(6)),
  },
  {
    id: 't-21', title: 'Activation metrics dashboard',
    description: 'DAU/WAU/MAU, retention cohorts, and Aha-moment tracking.',
    status: 'done', priority: 'medium',
    project_id: SEED_PROJECT_4.id, assignee_id: SEED_USER_5.id,
    due_date: dayOnly(daysAgo(5)), created_at: iso(daysAgo(14)), updated_at: iso(daysAgo(6)),
  },
  {
    id: 't-22', title: 'Email drip campaign',
    description: 'Day 1, 3, 7 onboarding emails with personalized content.',
    status: 'in_progress', priority: 'low',
    project_id: SEED_PROJECT_4.id, assignee_id: SEED_USER_6.id,
    due_date: dayOnly(daysAhead(14)), created_at: iso(daysAgo(5)), updated_at: iso(today),
  },
  {
    id: 't-23', title: 'Referral program design',
    description: 'Double-sided incentives, shareable links, fraud detection.',
    status: 'todo', priority: 'low',
    project_id: SEED_PROJECT_4.id, assignee_id: SEED_USER_2.id,
    due_date: dayOnly(daysAhead(17)), created_at: iso(daysAgo(3)), updated_at: iso(daysAgo(3)),
  },
  {
    id: 't-24', title: 'Pricing page experiment',
    description: 'Test 3-tier vs 4-tier pricing layout, measure conversion uplift.',
    status: 'done', priority: 'medium',
    project_id: SEED_PROJECT_4.id, assignee_id: SEED_USER.id,  // Arjun: done
    due_date: dayOnly(daysAgo(7)), created_at: iso(daysAgo(17)), updated_at: iso(daysAgo(8)),
  },
]
