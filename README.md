## Constantina

The official records management system for Malayang Mananampalataya Church. Admins register members, record their baptisms and confirmations, print certificates, and request deletions that the main admin reviews in [Tancing](https://github.com/mmchurchph/tancing).

---

### Setup

Requires Node 26 (see `.nvmrc`) and Yarn 1.

The shared `@mmchurchph/*` packages ([Costan](https://github.com/mmchurchph/costan)) are installed from GitHub Packages, so set a GitHub token with `read:packages` first:

```bash
export COSTAN_CLIENT_TOKEN=<github-token>
nvm use
yarn install
```

Create `.env.local` with:

| Variable                            | Purpose                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| `MONGODB_URI`                       | MongoDB connection string (the same database Tancing uses)                             |
| `ADMIN_CODE_SECRET`                 | Key for hashing admin codes. Must match Tancing's; changing it invalidates every code. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key                                                                  |
| `CLERK_SECRET_KEY`                  | Clerk secret key                                                                       |

Admins and their codes are created in Tancing.

---

### Development

```bash
yarn dev     # Start the dev server
yarn build   # Production build
yarn lint    # ESLint
yarn format  # Format with Prettier
```
