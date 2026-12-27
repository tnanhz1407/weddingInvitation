# WeddingInvitation Backend — Modular Monolith

Node.js, Express 5, TypeScript strict. One REST API process, one PostgreSQL database (Supabase), separated by business capabilities. No microservice or network calls between modules.

```text
src/
├── app.ts                         # composition root: wire business modules
├── index.ts                       # server bootstrap
├── modules/
│   ├── auth/
│   │   ├── auth.routes.ts         # demo login only
│   │   ├── auth.service.ts        # token verification & request owner
│   │   ├── auth.middleware.ts     # HTTP bearer guard
│   │   └── auth.types.ts          # scoped auth context
│   ├── invitations/
│   │   ├── invitations.routes.ts # owner CRUD, publish/unpublish, public view
│   │   ├── invitations.service.ts# business rules, public projection
│   │   ├── invitations.validation.ts
│   │   ├── invitations.repository.ts # persistence interfaces
│   │   └── invitations.types.ts
│   └── rsvp/
│       ├── rsvp.routes.ts         # guest submit, owner's response list
│       ├── rsvp.service.ts        # validation, rate limit, ownership
│       ├── rsvp.validation.ts
│       ├── rsvp.repository.ts
│       └── rsvp.types.ts
├── infrastructure/persistence/
│   ├── supabase.store.ts          # request-scoped database adapter
│   ├── database.types.ts          # database and RPC contract
│   └── demo.store.ts              # development-only in-memory store
└── shared/
    ├── config/env.ts
    └── http/                      # errors, CORS, error handlers
test/
├── api.test.ts                    # HTTP regression tests
└── modules.test.ts                # isolated business rule tests
```

Request flow: route -> Auth middleware (if private) -> Service -> Repository interface -> Supabase adapter. A service does not depend on Express or the Supabase SDK. RSVP reads the published invitation/owner repository contract, not another module's concrete database implementation.

## Commands
From the repo root: `npm ci`, `npm run dev:backend`. Or from backend: `npm run dev`. Dev uses the tsx loader; production compiles TypeScript to JavaScript (`npm run build`, then `npm run start` within backend). Copy .env.example to .env and configure the existing project with its publishable key. Never commit .env. The existing Supabase migrations and JWT/RLS policies are unchanged.

## API routes
| Method | Route | Access |
|---|---|---|
| GET | /health | public |
| POST | /auth/demo | dev mode only |
| GET, POST | /invitations | owner |
| GET, PATCH | /invitations/:id | owner |
| POST | /invitations/:id/publish | owner |
| POST | /invitations/:id/unpublish | owner |
| GET | /public/:slug | published invite only |
| POST | /public/:slug/rsvp | published invite only |
| GET | /invitations/:id/rsvps | owner |

HTTP errors are normalized by the shared error handler. Backend authorization is checked inside owner services and by Supabase RLS; app requests use the caller's JWT, not a service-role key. RSVP has app-level and database rate limits.
