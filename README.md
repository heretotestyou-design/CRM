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
| `supabase` | Supabase CLI configuration, versioned Postgres schema, and workspace policies |
| `tests` | Tenant isolation tests against embedded Postgres |
| `.github/workflows/crm.yml` | GitHub Actions checks and Vercel deployment |

## Database and rollout

The initial migration defines workspaces, memberships, customers, projects, and leads. Composite foreign keys keep customer, project, lead, and assignee relationships within the company workspace. Row-level security grants signed-in members read access to their workspaces. Anonymous clients have no access to these tables. Memberships carry a role for future feature-level permissions.

### Local Supabase

With Docker running, start the project from the repository root. The first start applies the tracked migrations. Open Studio at http://127.0.0.1:54323.

```sh
npx --yes supabase@3.5.0 start
```

The dashboard demo still uses bundled sample data. The database starts empty and the migration relies on Supabase Auth for user identity. Login, onboarding, and live writes belong to the application integration.

### Hosted Supabase

For a dedicated hosted Supabase project, sign in, link the project reference, and review the migration plan before applying it.

```sh
npx --yes supabase@3.5.0 login
npx --yes supabase@3.5.0 link <project-ref>
npx --yes supabase@3.5.0 db push --remote --dry-run
npx --yes supabase@3.5.0 db push --remote
npx --yes supabase@3.5.0 migration list --remote
```

Use a separate database or branch for previews once the app reads live records. Keep the database password and Supabase secret key in server-side configuration.

The reference maps the business lifecycle from capture and registration through qualification and quotation, confirmation and transaction, and fulfilment and retention. A customer persists across projects and enquiries. Future quotation/order, invoice and payment, and delivery records should reference that chain within the same workspace. Keep invoice allocation and dispatch as separate stock events. Invoicing reduces sellable stock and dispatch reduces physical stock exactly once. Validate the existing accounting integration before implementing the billing handoff.

## GitHub Actions and Vercel

GitHub Actions deploys to `heretotestyou-7858/tiles-project`. CI installs locked dependencies, audits high and critical vulnerabilities, runs lint and type checks, tests Postgres workspace isolation, builds with Node.js 24, and verifies that the production server serves the CRM and its browser assets. Same-repository PRs can deploy previews after CI passes. Forked PRs run checks only.

Pushes to `main` stage a production deployment. GitHub Actions promotes it to the production domain after the Vercel smoke test passes. Use **Run workflow** with the preview option to verify a branch on Vercel before merging. The Vercel Git integration does not deploy independently because `vercel.json` disables automatic Git deployments.

The workflow uses `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` as Actions variables and a project-scoped `VERCEL_TOKEN` in each deployment environment. Protected deployments also use `VERCEL_AUTOMATION_BYPASS_SECRET` for smoke tests. The workflow checks the target project before building.

### Animated status and WhatsApp

Each completed CI/CD run shows an animated avatar in its GitHub Actions summary. Select the avatar to open the full-size WebP. The `crm-ci-status` artifact contains the animation and a standalone HTML card. Both use [Agent Avatars](https://github.com/jamesalmeida/agent-avatars).

Optional WhatsApp alerts go to the development team just before a same-repository PR preview is uploaded to Vercel. The alert links to the Actions run. A messaging error leaves the deployment running.

Before enabling alerts, create a team-only API group using an eligible Official Business Account and Cloud API number. Follow [Meta’s Groups API setup](https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/get-started). Use an approved group template so alerts can go out at any time. Meta may charge per delivered recipient. See [Meta’s pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/pricing).

Create a template named `ceramica_preview_deployment` in `en_US` with one positional body parameter. Example body: `Ceramica CRM preview deployment is starting. Track the GitHub Actions run at {{1}} for deployment progress.` Set `WHATSAPP_TEMPLATE_NAME` or `WHATSAPP_TEMPLATE_LANGUAGE` as Actions variables if they differ.

Set these GitHub Actions secrets in the `preview` environment:

- `WHATSAPP_ACCESS_TOKEN` with `whatsapp_business_messaging` access for the sender
- `WHATSAPP_PHONE_NUMBER_ID` for the Cloud API sender
- `WHATSAPP_GROUP_ID` from the Groups API

Set the Actions variable `WHATSAPP_STATUS_ENABLED` to `true` in the `preview` environment when the group is ready to receive alerts.
