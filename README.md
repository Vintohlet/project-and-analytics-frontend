# NexusHub — Projects & Analytics Frontend

A modular Single Page Application (SPA) built for **Assignment 1: Design and Implementation of a Modular Frontend Application Architecture** (Advanced Frontend course).

It connects to the companion NestJS + PostgreSQL REST API (`projects-and-analytics-backend`) and demonstrates **Pragmatic Feature-Sliced Design (FSD)**, **Container / Presenter** separation, **Redux Toolkit** for global client/UI state, and **TanStack Query** for asynchronous server state management.

---

## Implemented Modules

| Module | Route(s) | Capabilities |
| :--- | :--- | :--- |
| **Authentication** | `/login`, `/register` | Email/username login, account registration, JWT persistence, route guards (`ProtectedRoute`, `PublicOnlyRoute`), quick demo fill |
| **Dashboard & Analytics** | `/dashboard` | 4 KPI cards, 4 interactive Recharts visualizations (14-Day Activity Area Chart with Tasks/Hours toggle, Tasks by Status Donut Chart, Budget vs Spent Bar Chart, Tasks by Priority Bar Chart), Redux-backed project filter, Recent Tasks table |
| **Projects Management** | `/projects`, `/projects/:id` | Debounced search, status filter, project cards with live budget/completion progress bars, create/edit modals, delete confirmation, project detail overview composed with project-scoped tasks |
| **Tasks Management** | `/tasks` | Paginated 8-column task table, debounced search, project/status/priority filters, inline 1-click status updates with cross-module invalidation, create/edit/delete modals |
| **Enterprise Data Grid (A2)** | `/data-grid`, `/performance-lab` | 2,500-record virtualized ledger (`@tanstack/react-virtual`), two-stage `useMemo`, `React.memo` + `useCallback`, live render telemetry bar, route & chart `React.lazy` code splitting |
| **Notifications** | `/notifications` | REST-backed notification feed, All / Unread filter, single & bulk mark-as-read, delete, live unread badge synced in Header & Sidebar |
| **Profile & Settings** | `/profile` | Account overview card, profile editing with avatar URL + clickable presets + automatic initials fallback, Workspace Preferences (`Compact Table Mode` synced via Redux, Email Notifications, Language), Password change with validation |

---

## Tech Stack

- **Core:** React 19, TypeScript 6 (strict mode), Vite 8, React Router DOM 7
- **Client / UI State:** Redux Toolkit (`authSlice`, `uiSlice`) + React Redux
- **Server / Async State:** TanStack Query v5 + Axios (JWT request interceptor & centralized 401 handler)
- **UI & Data Visualization:** Material UI v9 (`cssVariables: true`, light theme), Recharts v3
- **Code Quality:** ESLint 10 (flat config), Prettier

---

## Project Structure (Pragmatic FSD)

Dependencies strictly flow downward: **`app → pages → widgets → features → shared`**. Feature slices never import one another directly; cross-feature communication happens through shared TanStack Query cache keys (`queryKeys.ts`) and Redux UI state.

```text
src/
├── app/                      # App initialization, providers, routing, Redux store
│   ├── providers/            # AppProviders (Redux, QueryClient, MUI Theme, Router), GlobalSnackbar
│   ├── router/               # AppRouter, RouteGuards (ProtectedRoute / PublicOnlyRoute)
│   ├── store/                # Redux store, typed hooks, slices (authSlice, uiSlice)
│   └── App.tsx
├── pages/                    # Thin route-level page composers (no business logic)
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProjectsPage.tsx
│   ├── ProjectDetailsPage.tsx
│   ├── TasksPage.tsx
│   ├── NotificationsPage.tsx
│   └── ProfilePage.tsx
├── widgets/                  # Composite layout blocks combining multiple UI concerns
│   └── app-shell/            # Responsive AppShell (Left Sidebar + Top Header + Profile Dropdown)
├── features/                 # Independent functional modules (api / model / ui + index.ts)
│   ├── auth/                 # Login/Register Container & Presenters, auth API & hooks
│   ├── dashboard/            # DashboardContainer, KPI cards & 4 Recharts Presenters
│   ├── projects/             # ProjectsListContainer, ProjectDetailsOverview, Card & Form modal
│   ├── tasks/                # TasksListContainer, TasksTablePresenter, TaskFormDialog
│   ├── notifications/        # NotificationsContainer, NotificationItemPresenter
│   └── profile/              # ProfileContainer, Overview, ProfileForm, Settings, Password
└── shared/                   # Business-agnostic infrastructure & reusable primitives
    ├── api/                  # httpClient (Axios + interceptors), queryKeys factory
    ├── config/               # env.ts, theme.ts (MUI design tokens)
    ├── hooks/                # Reusable custom hooks (useDebounce, useDisclosure)
    ├── lib/                  # Pure formatters (getInitials, formatCurrency, formatDate)
    └── ui/                   # StatusChips, ErrorState, ConfirmDialog
```

---

## Prerequisites

- **Node.js** `>= 20` (tested on `v24.11.0`)
- **npm** `>= 10`
- Running backend API (`projects-and-analytics-backend`) on `http://localhost:4000/api`

---

## Installation & Execution

### 1. Clone and install dependencies
```bash
git clone https://github.com/Vintohlet/project-and-analytics-frontend.git
cd project-and-analytics-frontend
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env`:
```env
VITE_API_URL=http://localhost:4000/api
```

### 3. Run the development server
```bash
npm run dev
```
The application will be available at **`http://localhost:5173`**.

### 4. Demo Account (seeded by backend)
- **Email:** `demo@nexus.dev` (or username `demo`)
- **Password:** `Password123!`
- You can also click **"Fill Demo Credentials (demo@nexus.dev)"** on `/login`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR (`http://localhost:5173`) |
| `npm run build` | Run strict TypeScript check (`tsc -b`) and build production bundle to `dist/` |
| `npm run lint` | Run ESLint across the codebase |
| `npm run format` | Format `src/**/*.{ts,tsx,css}` with Prettier |
| `npm run preview` | Preview the production build locally |

---

## Assignment 2 — Performance Profiling Branches

Both initial and optimized versions are preserved in Git for direct side-by-side comparison:

- **`a2-initial`**: Unoptimized 2,500-row Data Grid (no virtualization, no `React.memo` / `useMemo` / `useCallback`, monolithic `1,293 kB` initial bundle).
- **`a2-optimized` / `main`**: Optimized version (`@tanstack/react-virtual`, `React.memo`, two-stage `useMemo`, `useCallback`, `React.lazy` + `Suspense`, Vite Rolldown vendor splitting).

To reproduce production Lighthouse benchmarks:
```bash
npm run build
npm run preview -- --port 4173
# Open http://localhost:4173/performance-lab (or run Lighthouse against it)
```
