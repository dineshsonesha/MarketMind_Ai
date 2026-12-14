# API Contracts

Use versioned REST endpoints under `/api/v1`. Define DTOs with Zod or class-validator and generate OpenAPI documentation. Responses should be consistent and typed.

## 1. Response conventions

Success:

```json
{
  "data": {},
  "meta": { "requestId": "req_123" }
}
```

Error:

```json
{
  "error": {
    "code": "INSTRUMENT_NOT_ACTIVE",
    "message": "This instrument is not currently available.",
    "requestId": "req_123"
  }
}
```

List endpoints should use cursor or page-based pagination consistently. Never return provider credentials or internal raw secret fields.

## 2. User APIs

| Method | Route | Purpose |
|---|---|---|
| GET | `/market/overview` | Market summary from configured, permitted data. |
| GET | `/instruments/search?q=` | Search ACTIVE canonical instruments. |
| GET | `/instruments` | Filter ACTIVE instruments. |
| GET | `/instruments/:id` | Instrument detail and visibility validation. |
| GET | `/instruments/:id/quote` | Latest quote plus source/freshness metadata. |
| GET | `/instruments/:id/candles` | OHLCV with interval/from/to. |
| GET | `/instruments/:id/indicators` | Indicator values for a timeframe/range. |
| GET | `/instruments/:id/predictions` | Latest and historical analytical outlooks. |
| GET | `/categories` | Active categories. |
| GET | `/categories/:slug/instruments` | Active instruments in category. |
| GET/POST | `/watchlists` | List/create user's watchlists. |
| GET/PATCH/DELETE | `/watchlists/:id` | Read/update/delete own watchlist. |
| POST/DELETE | `/watchlists/:id/items` | Add/remove canonical instruments. |
| GET/POST | `/alerts` | List/create target alerts. |
| PATCH/DELETE | `/alerts/:id` | Pause/rearm/cancel own alert. |
| GET | `/alerts/:id/events` | Trigger history. |
| POST | `/ai/conversations` | Create instrument-scoped conversation. |
| GET | `/ai/conversations` | List user's conversations. |
| GET/DELETE | `/ai/conversations/:id` | Read/delete own conversation. |
| POST | `/ai/conversations/:id/messages` | Submit user message. |
| GET | `/research/news` | Filtered news/research. |
| GET | `/screener` | Run validated screener filters. |
| GET/POST | `/saved-analyses` | List/save analysis snapshots. |

## 3. Admin APIs

All routes below require backend-verified ADMIN or SUPER_ADMIN authorization.

| Method | Route | Purpose |
|---|---|---|
| GET/POST | `/admin/providers` | List/register provider connection. |
| GET/PATCH/DELETE | `/admin/providers/:id` | View/update/deactivate configuration. |
| POST | `/admin/providers/:id/test` | Test provider connection. |
| GET | `/admin/providers/:id/health` | Provider health and latest sync status. |
| GET | `/admin/providers/:id/capabilities` | Declared and tested capabilities. |
| GET | `/admin/providers/:id/search-instruments?q=` | Search provider instruments. |
| POST | `/admin/instruments/import` | Import selected provider instruments. |
| GET/POST | `/admin/instruments` | List/create canonical instrument. |
| GET/PATCH | `/admin/instruments/:id` | View/update instrument. |
| POST | `/admin/instruments/:id/activate` | Activate after validation. |
| POST | `/admin/instruments/:id/block` | Block from user access. |
| POST | `/admin/instruments/:id/archive` | Archive instrument. |
| GET/POST | `/admin/categories` | List/create categories. |
| PATCH/DELETE | `/admin/categories/:id` | Edit/archive category. |
| PUT | `/admin/categories/:id/instruments` | Replace/assign category mapping. |
| GET | `/admin/users` | Search users. |
| PATCH | `/admin/users/:id/role` | Restricted role management. |
| GET | `/admin/audit-logs` | Search audit events. |

## 4. Candle query example

`GET /api/v1/instruments/{id}/candles?interval=ONE_DAY&from=2026-01-01T00:00:00Z&to=2026-02-01T00:00:00Z`

Response:

```json
{
  "data": {
    "instrumentId": "ins_123",
    "interval": "ONE_DAY",
    "currency": "INR",
    "dataMode": "DELAYED",
    "provider": "provider_connection_1",
    "asOf": "2026-01-31T10:00:00Z",
    "candles": [
      { "time": "2026-01-30T00:00:00Z", "open": "101.20", "high": "104.00", "low": "100.50", "close": "103.50", "volume": "125000" }
    ]
  }
}
```

Use decimal-safe serialization for monetary/volume values; do not rely on binary floating point for persistent financial values.

## 5. Prediction example

```json
{
  "data": {
    "instrumentId": "ins_123",
    "outlook": "BULLISH",
    "horizon": "FIVE_DAYS",
    "confidence": "0.71",
    "probabilityUp": null,
    "generatedAt": "2026-01-31T10:05:00Z",
    "inputDataAsOf": "2026-01-31T10:00:00Z",
    "modelVersion": "technical-ensemble-0.1.0",
    "expiresAt": "2026-02-05T10:00:00Z",
    "summary": "Positive momentum is present, but volatility remains elevated.",
    "positiveFactors": ["..."],
    "negativeFactors": ["..."],
    "limitations": ["..."],
    "dataMode": "DELAYED"
  }
}
```

`probabilityUp` is null unless the model is calibrated and the API contract can explain its meaning.

## 6. Chat message example

Request:

```json
{
  "message": "Explain the latest daily chart and RSI for this instrument.",
  "context": { "timeframe": "ONE_DAY", "dateRange": "1M" }
}
```

The backend derives the authoritative instrument ID from the conversation record. Do not trust a client-provided symbol to override the conversation's instrument context.

Response should contain assistant text, data-as-of timestamp, structured source references and any follow-up suggestions. The assistant cannot call order/trading tools because those tools must not exist in this product.

## 7. Target alert example

Request:

```json
{
  "instrumentId": "ins_123",
  "condition": "CROSSES_ABOVE",
  "targetPrice": "1500.00",
  "currency": "INR",
  "expiresAt": null,
  "channels": ["IN_APP"]
}
```

The request must be confirmed by the user before persistence. The backend validates the instrument is ACTIVE and that a qualifying data feed exists.

## 8. Security and authorization rules

- Clerk token is verified by NestJS.
- Every user-owned record is checked against authenticated user ID.
- Admin writes are audited.
- Provider credentials are never included in GET responses.
- Instrument visibility is checked on every detail/chart/AI/alert route.
- Rate limits apply to chat, screener, provider-backed search and alert creation.
