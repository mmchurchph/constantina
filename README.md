## Constantina

The official records management system for Malayang Mananampalataya Church.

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

- **Framework** — Next.js (App Router)
- **Database** — MongoDB via Mongoose
- **Authentication** — Clerk (session) + custom admin code (app-level)
- **Styling** — SASS Modules
- **Language** — TypeScript

---

### Architecture

```
Pages/Components → useFetch hook → /app/api/* routes → services/* → Mongoose models → MongoDB
```

| Layer | Location | Responsibility |
|---|---|---|
| Pages | `app/(pages)/` | UI, client state, user interaction |
| API Routes | `app/api/` | Auth guard, request parsing, response |
| Services | `app/services/` | Business logic, DB queries |
| Models | `app/models/` | Mongoose schemas |

**Auth** is enforced at two layers:
1. Clerk middleware (`proxy.ts`) protects all routes
2. `withApiAuth` HOF wraps every API route handler

**State** is managed via `AppContext` + `useReducer` for domain data (`admin`, `member`, `configs`, `officiants`) and a separate `ModalContext` for UI state. Admin identity is also persisted in `sessionStorage` via `lib/adminSession.ts`.

---

### Path Aliases

`@/*` maps to `./app/*`

---

### Key Conventions

- All primary keys are UUIDs (not Mongo `_id`)
- Every write action is logged via `POST /api/audits`
- `'use client'` pages live under `app/create/`, `app/edit/`, `app/members/`
- Shared components in `app/components/` with co-located `.module.scss`
- Helper/formatting utilities in `app/lib/helpers/`
- Branch naming: `CSTN-XXXXX`

---

### API Routes

| Method | Route | Description |
|---|---|---|
| GET / PATCH | `/api/admins/[id]` | Fetch or update admin by code |
| POST | `/api/audits` | Create audit log entry |
| GET | `/api/configs` | Fetch all config values |
| GET / POST | `/api/members` | Search members or create new |
| GET / PATCH | `/api/members/[id]` | Fetch or update member |
| GET / POST | `/api/officiants` | List active officiants or fetch all |
| GET | `/api/officiants/[id]` | Fetch officiant by ID |
| GET / POST | `/api/records/baptism` | List or create baptism records |
| GET / PATCH | `/api/records/baptism/[id]` | Fetch or update baptism record |
| GET / POST | `/api/records/confirmation` | List or create confirmation records |
| GET / PATCH | `/api/records/confirmation/[id]` | Fetch or update confirmation record |

---

### Environment Variables

```bash
MONGODB_URI

MONGODB_COLLECTION_ADMINS
MONGODB_COLLECTION_BAPTISM
MONGODB_COLLECTION_CONFIGS
MONGODB_COLLECTION_CONFIRMATION
MONGODB_COLLECTION_LOGS
MONGODB_COLLECTION_MEMBERS
MONGODB_COLLECTION_OFFICIANTS
```
