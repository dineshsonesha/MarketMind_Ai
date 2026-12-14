# Product Requirements

## 1. Roles and permissions

| Role | Permissions |
|---|---|
| USER | Search ACTIVE instruments, view charts/analysis/news, use stock chatbot, create watchlists and target alerts, manage own settings. |
| PREMIUM_USER | USER permissions plus configurable premium quotas/features. Do not invent premium-only features until product rules are approved. |
| ADMIN | Manage providers, import/edit instruments, create categories, activate/block/archive instruments, inspect operational health and audit logs. |
| SUPER_ADMIN | All ADMIN permissions plus manage admin roles and high-risk system configuration. |

Role enforcement must happen in the backend. The frontend may hide controls but is not a security boundary.

## 2. Main functional requirements

### User experience
- Clerk registration and login.
- Global symbol/name search.
- Category explorer backed by admin-created database categories.
- ACTIVE instrument detail page.
- Interactive candle chart and timeframe selection.
- Indicators and chart overlays.
- AI market outlook and explanation.
- Personal AI conversation scoped to one user and one instrument.
- Financial news and research feed.
- Private watchlists and saved analyses.
- Target-only alerts and trigger history.
- Responsive layouts, loading states, empty states and errors.

### Administration
- Provider template selection and provider configuration.
- Encrypted credential storage.
- Provider connection test and health history.
- Instrument discovery/import from configured providers.
- Duplicate detection and canonical instrument mapping.
- Manual instrument registration when needed.
- Dynamic category creation/edit/archive.
- Many-to-many instrument/category assignment.
- Instrument states: PENDING, ACTIVE, BLOCKED, ARCHIVED.
- Audit log for all material admin changes.

### Data quality
- Every quote/candle has provider/source and timestamps.
- Every dataset has a data mode: REALTIME, DELAYED, END_OF_DAY, HISTORICAL or DEMO.
- Missing/stale data is not silently represented as current.
- Provider symbol mapping is explicit per provider.
- Provider failures are visible and retryable.
- No fallback may silently convert demo data into a LIVE display.

## 3. Analytical output requirements

Permitted market-outlook labels:
- BULLISH
- BEARISH
- NEUTRAL
- UNCERTAIN

A prediction record must include instrument, horizon, generated timestamp, data-as-of timestamp, model version, input dataset reference, confidence estimate, explanation, positive/negative factors and expiry/invalidation state.

Avoid presenting uncalibrated model scores as probabilities. If probabilities are shown, document the calibration method and evaluation window.

## 4. Target alert requirements

Supported initial rules:
- Price crosses above a target.
- Price crosses below a target.

Default behavior is one-time. User confirms alert creation or material changes. An alert fires only after an observed quote/candle crosses the configured target. Do not send approaching-target, market-news, daily digest or generic AI-signal notifications.

## 5. Non-functional requirements

- Responsive at 1440, 1280, 1024, 768, 390 and 360 CSS pixels.
- Readable typography and accessible contrast.
- Server-side authentication and authorization.
- Data isolation by user.
- Idempotent alert processing.
- Rate limiting and provider quotas.
- Structured logs and audit records.
- Automated tests for provider mapping, permissions, alert crossing and instrument visibility.
- No secrets in frontend bundles or source control.

## 6. Out of scope

No trading, paper trading, order lifecycle, payment, wallet, deposits/withdrawals, brokerage execution, trading KYC, transaction portfolio or real-money investment flow.
