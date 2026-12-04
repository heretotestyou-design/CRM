# Ceramica CRM

Ceramica is a multi-company CRM foundation for tile businesses. It uses one Next.js application with feature modules, shadcn/ui components, and a shared Supabase Postgres database designed around isolated company workspaces.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 for the Owner Control Center. The demo workspace includes a searchable lead register, stage filters, and department queues. The UI uses bundled sample data and starts without cloud credentials.

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/app` | App Router routes, layout, and theme |
| `src/features/overview` | Owner dashboard and demo data |
| `src/components/ui` | Generated shadcn/ui primitives |
| `src/lib` | Shared utilities |
| `supabase/migrations` | Versioned Postgres schema and workspace policies |
| `tests` | Tenant isolation tests against embedded Postgres |
| `.github/workflows/crm.yml` | GitHub Actions checks and Vercel deployment |

## Database and rollout

The initial migration defines workspaces, memberships, customers, projects, and leads. Composite foreign keys keep customer, project, lead, and assignee relationships within the company workspace. Row-level security grants signed-in members read access to their workspaces. Anonymous clients have no access to these tables. Memberships carry a role for future feature-level permissions.

Apply the migration to a Supabase development project with the Supabase CLI before wiring up live data. The migration relies on Supabase Auth for user identity. Cloud database provisioning, login, onboarding, and live writes are pending.

The reference maps the business lifecycle from capture and registration through qualification and quotation, confirmation and transaction, and fulfilment and retention. A customer persists across projects and enquiries. Future quotation/order, invoice and payment, and delivery records should reference that chain within the same workspace. Keep invoice allocation and dispatch as separate stock events. Invoicing reduces sellable stock and dispatch reduces physical stock exactly once. Validate the existing accounting integration before implementing the billing handoff.

## GitHub Actions and Vercel

Pull requests and pushes to `main` run linting, type checks, the Postgres isolation test, and a production build. Passing checks gate Vercel previews for same-repository PRs and production deployments for `main`. Forked PRs run checks only. GitHub Actions controls deployments through `vercel.json`.

The repository uses `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` as Actions variables and `VERCEL_TOKEN` as an Actions secret. To connect a new Vercel project, create a project-scoped token, configure those three values, and run the **CRM CI/CD** workflow on `main`.
