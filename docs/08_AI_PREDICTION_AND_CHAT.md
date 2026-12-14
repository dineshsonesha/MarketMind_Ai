# Routes and Navigation Map

## Public routes

| Route | Purpose |
|---|---|
| `/` | Landing page and product overview. |
| `/features` | Product feature explanation. |
| `/pricing` | Optional subscription plan information; do not add payment processing unless scope is approved. |
| `/sign-in` | Clerk sign-in. |
| `/sign-up` | Clerk sign-up. |

## Authenticated user routes

| Route | Purpose |
|---|---|
| `/dashboard` | Market intelligence overview and user research workspace. |
| `/markets` | Global market explorer. |
| `/categories` | List of active admin-managed categories. |
| `/categories/[slug]` | Instruments in one category. |
| `/stocks/[instrumentId]` | Canonical instrument analysis workspace. Prefer instrument ID internally; symbol can be a readable alias. |
| `/watchlists` | User's watchlists. |
| `/watchlists/[watchlistId]` | Selected watchlist. |
| `/assistant` | AI conversation landing/history. |
| `/assistant/[conversationId]` | A user-owned conversation associated with an instrument. |
| `/research` | News and research feed. |
| `/research/[articleId]` | Research/news detail. |
| `/screener` | Market screener. |
| `/alerts` | User's target alerts and trigger history. |
| `/saved-analysis` | User's saved chart analyses. |
| `/settings` | Profile and preferences. |

## Admin routes

| Route | Purpose |
|---|---|
| `/admin` | Admin overview and provider/system health. |
| `/admin/providers` | Provider connection list. |
| `/admin/providers/new` | Add provider connection. |
| `/admin/providers/[providerId]` | Configure provider, test connection and inspect health. |
| `/admin/instruments` | Search/import/manage canonical instruments. |
| `/admin/instruments/import` | Provider-driven import wizard. |
| `/admin/instruments/[instrumentId]` | Edit instrument and provider mappings. |
| `/admin/categories` | Create/edit/archive categories and assignments. |
| `/admin/users` | User and role management. |
| `/admin/audit-logs` | Administrative audit events. |

## Navigation behavior

- Admin routes require ADMIN or SUPER_ADMIN verified on the server.
- Normal user routes require a valid Clerk session.
- A blocked/pending/archived instrument must fail the backend authorization/visibility check even if the URL is known.
- A chat conversation ID is not authorization: verify ownership on every request.
- Use route-level loading and not-found states.
