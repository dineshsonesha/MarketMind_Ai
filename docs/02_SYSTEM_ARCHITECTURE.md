# Implementation Roadmap and Quality Gates

## Phase 0 — Repository audit and foundation

- Inspect existing repository and current dependencies.
- Map current routes/components/services before changing them.
- Confirm no prohibited trading modules exist.
- Establish TypeScript, linting, formatting, testing and environment config.
- Establish database migration workflow.
- Create design tokens and reusable application shell.

**Gate:** project boots locally; lint/typecheck/test commands exist; design shell renders at desktop and mobile.

## Phase 1 — Authentication and access control

- Clerk frontend integration.
- Backend token verification.
- UserProfile sync/upsert.
- Role-based guards.
- User-owned data scope.

**Gate:** unauthorized users cannot access protected/admin APIs; role checks are tested.

## Phase 2 — Admin provider and instrument control plane

- Provider registry/configuration.
- Encrypted credential service.
- Provider connection test.
- Capability registry.
- Instrument search/import.
- Canonical instrument and provider mapping.
- Dynamic category CRUD and assignment.
- PENDING/ACTIVE/BLOCKED/ARCHIVED state.
- Admin audit log.

**Gate:** admin can add/test provider, import sample instruments, create categories and activate/block instruments; user discovery respects status.

## Phase 3 — Market data pipeline

- Implement first provider adapter.
- Normalize quotes/candles.
- Persist provider source and timestamps.
- Redis cache and BullMQ sync worker.
- Freshness/error state.
- Provider fallback with mapping validation.

**Gate:** quote and candles are traceable to provider, timestamp and data mode; stale/missing data is not presented as live.

## Phase 4 — User discovery and chart workspace

- Market overview.
- Global search.
- Category explorer.
- Instrument detail.
- Candlestick chart and time filters.
- Technical indicators.

**Gate:** timeframe changes query the correct dataset; chart resizes responsively; blocked instruments cannot be opened.

## Phase 5 — AI analysis and personal instrument assistant

- Feature generation.
- Baseline prediction model.
- Time-ordered evaluation and model metadata.
- Forecast explanation.
- Per-user/per-instrument conversations.
- RAG/source retrieval.
- Tool permission boundary.

**Gate:** prediction is reproducible/versioned; chatbot correctly uses selected instrument and citations; no trading tools exist.

## Phase 6 — Target-only alerts

- Alert form and confirmation.
- Chatbot intent parsing and draft.
- Deterministic evaluator.
- Event idempotency.
- In-app notifications and optional user-enabled channels.
- Trigger history and rearm.

**Gate:** all tests in `09_TARGET_ALERTS.md` pass; no generic market/news/prediction notifications are emitted.

## Phase 7 — Research, watchlists and screener

- Watchlists.
- Saved analysis.
- News feed and summaries.
- Screener filters.
- Market/sector summaries.

**Gate:** private resources are isolated by user; news sources and timestamps are shown.

## Phase 8 — Hardening and deployment

- Security review.
- Provider quota tests.
- Database index review.
- Accessibility review.
- Screenshot-based visual QA.
- Docker and CI pipeline.
- Monitoring, backups and runbooks.
- Data licensing confirmation.

**Gate:** production checklist signed off; no secrets in repository; provider redistribution permissions documented.

## Recommended MVP order

Prioritize: Admin provider/instrument/category management → market data → stock analysis workspace → personal stock chatbot → target-only alerts. Add advanced research/screener features after this vertical slice is stable.
