# PROJECT-CONTEXT.md

## Zara AI dashboard preview work

- Repository: `Alishair5-crypto/whatsapp-webhook`
- Target branch: `fix/dashboard-preview-data-ui`
- Base design branch: `phase-1-world-class-design`
- Production must remain untouched.

## Dashboard data source findings

- `/api/dashboard-live` reads customer activity and products from Neon PostgreSQL using `DATABASE_URL`.
- `lib/order-store.js` also reads and writes the order ledger through Neon PostgreSQL.
- `/api/dashboard-data` is retired and returns HTTP 410; its response explicitly directs callers to `/api/dashboard-live`.
- Google Sheets variables are not used by the current dashboard-live data path.
- Vercel environment inspection showed `DATABASE_URL` targeted only to Production, not Preview.
- `BLOB_READ_WRITE_TOKEN` is already targeted to Preview and Production; it is not the primary data source for `/api/dashboard-live`.

## Preview-only UI changes

- Removed unsupported KPI placeholders and developer-facing Needs You messages.
- Replaced unsupported agent-control error copy with a compact, non-interactive Zara ON status indicator. No agent-control API was introduced.
- Replaced developer/system Settings cards with Business name, Workspace, and Zara status.
- Added an in-flow dashboard data error card with Retry; removed the overlapping temporary-unavailable toast.
- Kept the mobile topbar kicker on one line and tightened the agent status control.
- No WhatsApp sending credentials or production environment variables were changed.
- No production deployment was triggered.

## Validation status

- Source-level transformation checks passed for removal of developer-facing copy, unsupported KPI cards, and presence of the error card/mobile title styling.
- Full local npm tests and npm audit are not yet verified because the execution environment could not resolve github.com for repository cloning.
- Vercel Preview build and runtime checks remain required before declaring completion.
