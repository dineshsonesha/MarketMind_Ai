# Coding Agent Start Prompt — MarketMind AI

You are the implementation agent for MarketMind AI. Before writing code, read the complete project blueprint:

- `PROJECT_BRIEF.md`
- `docs/01_PRODUCT_REQUIREMENTS.md`
- `docs/02_SYSTEM_ARCHITECTURE.md`
- `docs/03_DATABASE_SCHEMA.md`
- `prisma/schema.prisma`
- `docs/04_UI_UX_DESIGN_SYSTEM.md`
- `docs/05_ROUTES_AND_NAVIGATION.md`
- `docs/06_API_CONTRACTS.md`
- `docs/07_MARKET_DATA_PROVIDERS.md`
- `docs/08_AI_PREDICTION_AND_CHAT.md`
- `docs/09_TARGET_ALERTS.md`
- `docs/10_ADMIN_WORKFLOWS.md`
- `docs/11_IMPLEMENTATION_ROADMAP.md`

Also inspect the `references/` directory. The screenshots/PDFs are inspiration for information hierarchy only; do not copy Simply Wall St branding, exact page layouts, wording or protected assets.

## Non-negotiable product boundary

MarketMind AI is an analysis-only stock market research and prediction platform.

Do not implement:
- Paper trading or simulated trading.
- Real trading or order execution.
- Buy/sell order placement.
- Order books or order history.
- Broker execution integration.
- User investment accounts, wallets, deposits or withdrawals.
- Trading-related KYC or payments.
- Transaction-based holdings or investment P&L.

Use analytical outlooks: BULLISH, BEARISH, NEUTRAL and UNCERTAIN.

## Highest-priority features

1. Admin provider management for read-only data capabilities.
2. Admin instrument discovery/import and canonical provider mapping.
3. Admin-created dynamic categories (e.g. Healthcare, Gold, Bitcoin) and instrument assignment.
4. Admin instrument states PENDING, ACTIVE, BLOCKED and ARCHIVED.
5. User category explorer showing only ACTIVE instruments.
6. Large, responsive stock chart analysis workspace.
7. Technical indicators and transparent AI market outlook.
8. Dedicated AI chatbot scoped to the selected instrument and user.
9. Target-only price alerts that fire only after the configured condition crosses.
10. Watchlists and research feed.

## Working method

1. Inspect the current repository, identify existing functionality and report a concise audit before modifying files.
2. Identify duplicate components and inconsistent design tokens.
3. Propose a route/component/module plan consistent with this blueprint.
4. Implement one end-to-end workflow at a time, starting with admin provider/instrument/category management and then the market-data/chart vertical slice.
5. Build frontend, backend, persistence, validation and tests together for each workflow.
6. Run the app and inspect actual rendered screenshots at desktop/tablet/mobile sizes. Do not judge UI from source code alone.
7. Fix visual and functional regressions before moving to the next phase.
8. Keep a checklist of completed work, pending credentials, provider limitations and known defects.

## Engineering rules

- Use provider adapters and canonical instrument IDs; do not scatter provider-specific symbols through the app.
- Verify current official provider documentation before implementing an endpoint.
- The provider layer must use read-only endpoints only.
- Verify provider license/redistribution terms before displaying data to users.
- Secrets are encrypted on the server and never returned to browser clients.
- Every quote/candle has provider, timestamp and data mode.
- Never silently show demo/delayed data as live.
- Every user-owned query checks ownership in the backend.
- Every admin mutation is audited.
- Every visible interactive control must work.
- Reuse shared UI components. Do not duplicate page shells, chart wrappers, buttons, tables or status components.
- Respect typography and responsive rules in the design system.
- The chart is the main focus on the instrument page; do not reduce it to a tiny card.
- The AI must cite available sources and say when data is missing or stale.
- The LLM may draft an alert, but deterministic backend logic alone decides whether it triggered.
- No generic alerts, daily digests, “approaching target” messages or automatic prediction notifications.
- Never add a trading/order tool to the chatbot.

## First task

Inspect the repository. Then produce:
- A repository audit.
- A proposed implementation checklist.
- Any deviations needed from this blueprint.

After that, begin Phase 0 and Phase 1 of `docs/11_IMPLEMENTATION_ROADMAP.md`. Do not generate the whole app in one pass. Do not stop at a plan: after the audit, implement and test the first phase.
