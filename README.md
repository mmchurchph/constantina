## Constantina

The official records management system for Malayang Mananampalataya Church.

---

### Setup

Requires Node 26 (see `.nvmrc`) and a GitHub token with access to the `@mmchurchph` packages.

```bash
nvm use
export COSTAN_CLIENT_TOKEN=<github-token>
yarn install
```

---

### Commands

```bash
yarn dev        # Start dev server with Turbopack
yarn build      # Build for production
yarn start      # Start production server
yarn lint       # Run ESLint
```

---

### Stack

- **Framework** — Next.js 16 (App Router), React 19
- **Database** — MongoDB via Mongoose
- **Shared packages** — `@mmchurchph/models` (Mongoose models) and `@mmchurchph/types` (domain types), published to GitHub Packages
- **Authentication** — Clerk (session) + custom admin code (app-level)
- **PDF export** — html2pdf.js
- **Styling** — SASS Modules
- **Language** — TypeScript

---

### Architecture

```
Pages/Components → useFetch hook → /app/api/* routes → services/* → Mongoose models → MongoDB
```

| Layer | Location | Responsibility |
|---|---|---|
| Pages | `app/create/`, `app/edit/`, `app/members/`, `app/search/` | UI, client state, user interaction |
| API Routes | `app/api/` | Auth guard, request parsing, audit logging, response |
| Services | `app/services/` | Business logic, DB queries |
| Models | `@mmchurchph/models`, `app/models/` (config only) | Mongoose schemas |

**Auth** is enforced at two layers:
1. Clerk middleware (`proxy.ts`) protects all routes, and the `withApiAuth` wrapper guards every API route handler
2. An admin code entered on the homepage; pages wrapped in `withAdminCheck` redirect to `/` without an admin session

**State** is managed via `AppContext` + `useReducer` (`admin`, `configs`, `officiants`). Admin identity is also persisted in `localStorage` via `lib/adminSession.ts`.

---

### Path Aliases

`@/*` maps to `./app/*`

---

### Key Conventions

- All primary keys are UUIDs (not Mongo `_id`); fields are snake_case
- Every write action is audit-logged by its API route
- Status and option values are `as const` objects, not enums: `MemberStatus` comes from `@mmchurchph/types`, the rest live in `app/constants/`
- Records have no status field; the `Record` component flags missing book/page/line with ⚠️
- Shared components in `app/components/` with co-located `.module.scss`
- Helper/formatting utilities in `app/lib/helpers/`
- Branch naming: `CSTN-XXXXX`

---

### API Routes

| Method | Route | Description |
|---|---|---|
| GET / PATCH | `/api/admins/[id]` | Fetch admin by code, or log in (records last login) |
| POST | `/api/audits` | Create audit log entry |
| GET | `/api/configs` | Fetch all config values |
| GET / POST | `/api/members` | Search members (paginated) or create new |
| GET / PATCH | `/api/members/[id]` | Fetch (`?by=registry` for registry number) or update member |
| GET | `/api/officiants` | List all officiants |
| GET | `/api/officiants/[id]` | Fetch officiant by ID |
| GET / POST | `/api/records/baptism` | List (paginated) or create baptism records |
| GET / PATCH | `/api/records/baptism/[id]` | Fetch (`?by=member_id` for member lookup) or update baptism record |
| GET / POST | `/api/records/confirmation` | List (paginated) or create confirmation records |
| GET / PATCH | `/api/records/confirmation/[id]` | Fetch (`?by=member_id` for member lookup) or update confirmation record |

---

### Environment Variables

```bash
# .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY

MONGODB_URI
MONGODB_COLLECTION_CONFIGS

# shell (for yarn install)
COSTAN_CLIENT_TOKEN
```
