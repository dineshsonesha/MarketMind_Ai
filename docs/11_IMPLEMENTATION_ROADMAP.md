# Database Schema Guide

The executable starter schema is [`../prisma/schema.prisma`](../prisma/schema.prisma). Treat it as the relational source of truth and evolve it through migrations.

## 1. Entity relationship overview

```mermaid
erDiagram
  USER_PROFILE ||--o{ WATCHLIST : owns
  USER_PROFILE ||--o{ TARGET_ALERT : creates
  USER_PROFILE ||--o{ AI_CONVERSATION : owns
  USER_PROFILE ||--o{ NOTIFICATION : receives
  USER_PROFILE ||--o{ SAVED_ANALYSIS : saves
  USER_PROFILE ||--o{ ADMIN_AUDIT_LOG : performs
  WATCHLIST ||--o{ WATCHLIST_ITEM : contains
  INSTRUMENT ||--o{ WATCHLIST_ITEM : tracked
  INSTRUMENT ||--o{ INSTRUMENT_CATEGORY_MAPPING : classified
  INSTRUMENT_CATEGORY ||--o{ INSTRUMENT_CATEGORY_MAPPING : includes
  INSTRUMENT ||--o{ INSTRUMENT_PROVIDER_MAPPING : mapped
  PROVIDER_CONNECTION ||--o{ INSTRUMENT_PROVIDER_MAPPING : identifies
  INSTRUMENT ||--o{ MARKET_QUOTE : quoted
  INSTRUMENT ||--o{ MARKET_CANDLE : charted
  INSTRUMENT ||--o{ PREDICTION : analyzed
  INSTRUMENT ||--o{ TARGET_ALERT : monitored
  TARGET_ALERT ||--o{ ALERT_EVENT : triggers
  ALERT_EVENT ||--o{ NOTIFICATION : delivers
  INSTRUMENT ||--o{ AI_CONVERSATION : context
  AI_CONVERSATION ||--o{ AI_MESSAGE : contains
  INSTRUMENT ||--o{ NEWS_INSTRUMENT : mentioned
  NEWS_ARTICLE ||--o{ NEWS_INSTRUMENT : associated
  PROVIDER_CONNECTION ||--o{ PROVIDER_SYNC_RUN : executes
  PROVIDER_CONNECTION ||--o{ PROVIDER_USAGE : consumes
```

## 2. Core entities

### UserProfile
Maps a Clerk user ID to application-specific role and profile metadata. Clerk remains the identity provider; do not store passwords in PostgreSQL.

### ProviderConnection
Represents an administrator-configured provider connection. Store provider code, label, non-secret configuration, capability metadata, status, priority and encrypted credentials. Never return decrypted credentials to the frontend.

### Instrument
The canonical instrument record (e.g. a particular exchange-listed share, crypto pair, commodity contract, index or ETF). Keep asset type, exchange, currency and country separate from categories.

### InstrumentProviderMapping
Maps a canonical instrument to one provider's native symbol/identifier. A canonical instrument can have multiple provider mappings.

### InstrumentCategory and InstrumentCategoryMapping
Dynamic category records maintained by admins. Many-to-many mapping: an instrument can appear in multiple categories. Categories are not asset types.

### MarketQuote and MarketCandle
Normalized snapshots and historical OHLCV candles. Preserve data mode, provider and timestamps.

### Prediction
A versioned analytical output. It stores an outlook and supporting metadata, never an order instruction.

### TargetAlert and AlertEvent
A user-owned condition and its immutable trigger event. Alert creation and alert firing are different operations. The evaluator must be deterministic and idempotent.

### AIConversation and AIMessage
Conversations belong to a user and a canonical instrument. Enforce ownership on every read and write.

### Watchlist and SavedAnalysis
User-owned research organization records. They are not a trading portfolio or holding ledger.

## 3. Important indexes and constraints

- `InstrumentProviderMapping`: unique `(providerConnectionId, externalSymbol)`.
- `InstrumentCategory`: unique `slug`.
- `InstrumentCategoryMapping`: composite primary key `(instrumentId, categoryId)`.
- `MarketQuote`: one current snapshot per canonical instrument (or use a versioned quote table if history is required).
- `MarketCandle`: unique `(instrumentId, providerConnectionId, interval, candleAt)`.
- `TargetAlert`: index `(userId, status, instrumentId)`.
- `AlertEvent`: unique `eventKey`; also unique `(targetAlertId, sourceObservationId)` when using observation records.
- `AIConversation`: index `(userId, instrumentId, updatedAt)`.
- `AIMessage`: index `(conversationId, createdAt)`.
- `NewsArticle`: unique `(providerConnectionId, externalId)` when external IDs exist; otherwise deduplicate by normalized URL and publisher/date policy.

## 4. Data retention guidance

Define explicit retention for raw provider payloads, quote observations, candles, AI messages, alert events, provider logs and audit logs. Retention must respect provider contracts and applicable privacy obligations. Do not store unnecessary provider response payloads indefinitely.

## 5. Schema boundaries

Intentionally absent:
- Order / Trade / Execution.
- PaperTradingAccount / PaperHolding.
- BrokerageAccount.
- Wallet / Deposit / Withdrawal.
- Payment / TradingKyc.

Do not add these models unless the product scope is explicitly changed in a future approved specification.
