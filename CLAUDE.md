# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
pnpm dev          # Start all apps in watch mode (web on :3000, server on :3001)
pnpm build        # Build all packages via Turbo
pnpm start        # Start production servers
```

### Code Quality
```bash
pnpm lint         # Biome lint with auto-fix
pnpm lint:check   # Lint validation only (no fixes)
pnpm format:fix   # Biome format with auto-write
pnpm typecheck    # TypeScript type checking across all packages
```

### Testing
```bash
pnpm test:unit    # Run unit tests with coverage (server services only)
# Run a single test file:
cd apps/server && pnpm test:unit -- --testPathPattern="ticket-read"
```

### Database
```bash
pnpm db:generate  # Regenerate Prisma client after schema changes
pnpm db:migrate   # Create and apply new migration (dev)
pnpm db:deploy    # Apply pending migrations (production)
pnpm db:studio    # Open Prisma Studio GUI
```

## Architecture

### Monorepo Structure
- **`apps/server`** — NestJS REST API (port 3001), global prefix `/api`
- **`apps/web`** — Next.js 16 frontend (port 3000) with App Router
- **`packages/db`** — Prisma schema, migrations, generated client (`@repo/db`)
- **`packages/types`** — Shared TypeScript types (`@repo/types`)
- **`packages/enums`** — Shared enumerations (`@repo/enums`)
- **`packages/constants`** — Shared constants including `PERMISSIONS` (`@repo/constants`)
- **`packages/schemas`** — Zod validation schemas (`@repo/schemas`)
- **`packages/ui`** — Shared Radix UI + Tailwind components (`@repo/ui`)
- **`packages/utils`** — Shared utilities (`@repo/utils`)

Build orchestration uses **Turbo** — workspace package builds are automatically chained (e.g., `db:generate` runs before `build`).

### Backend (NestJS)

**Auth flow**: Better Auth handles sessions via cookie (`better-auth.session_token`). Microsoft OAuth is the only social provider. Users must be pre-seeded in the DB — auth will reject unrecognized emails. The `AuthUser` type comes from `src/common/auth.ts`.

**Permission system**: Role-based via `PermissionsGuard` + `@RequirePermissions()` decorator. Permissions are derived from both `userRoles` (direct user assignment) and `designationRoles` (via user's designation). Permission strings are defined in `@repo/constants` as `PERMISSIONS`.

**Ticket module** splits concerns into four services:
- `TicketReadService` — queries
- `TicketWriteService` — create/update/delete
- `TicketWorkflowService` — stage transitions
- `TicketAssignmentService` — assigning users to tickets

**Field engine**: Dynamic field system with `FieldsModule` (field definitions) and `FieldValuesModule` (per-ticket/item values). Fields support types: `TEXT, DATE, DROPDOWN, NUMBER, CURRENCY, KEY_VALUE, LIST, BOOLEAN, ENTITY_REFERENCE, TABLE`. Data sources: `STATIC_OPTIONS, PROJECT, USER, VERTICAL`.

**Event system**: Uses `@nestjs/event-emitter` for cross-module communication.

**Logging**: Pino with structured logging; request/response headers are redacted.

### Frontend (Next.js)

**Route groups**:
- `/(auth)/login` — unauthenticated routes
- `/(main)/admin` — admin dashboard
- `/(main)/dashboard` — user dashboard
- `/(main)/my-workspace` — user workspace

**Data fetching**: TanStack React Query (staleTime 60s, no refetch on window focus). SWR is also available for simpler cases.

**State**: No global client state manager — React Query is the source of truth for server state.

### Database

Prisma ORM with PostgreSQL, using the `@prisma/adapter-pg` adapter. Generated client output is at `packages/db/generated/prisma`. Key domain models: `User`, `Role`, `Designation`, `Project`, `Vertical`, `Ticket`, `TicketItem`, `Field`, `FieldValue`, `RoutingRule`, `AuditLog`.

### Code Style

**Linter/Formatter**: Biome (not ESLint/Prettier). Configured in `biome.json` at the root — tabs for indentation, single quotes, trailing commas.

**Commit format**: Conventional commits enforced via commitlint. Valid types: `build, chore, ci, docs, feat, fix, perf, refactor, revert, style, test, config`. Header max 120 chars.

**Package manager**: pnpm only (`only-allow pnpm` enforced).
