# Market Data Provider Integration Guide

**Verification date for references in this document: 27 November 2026.** Provider plans, SDKs, API paths, licensing, rate limits and authentication can change. Re-check official documents before implementation and production release.

## 1. Design principle

Provider connections are admin-managed read-only data sources. The platform consumes market information; it does not submit orders or manage brokerage accounts.

The provider adapter layer must normalize data into canonical application DTOs. Never let provider-specific response shapes leak throughout the frontend.

## 2. Provider registry

A provider connection should store:
- Provider code and display name.
- API base URL (if configurable and trusted).
- Authentication method.
- Encrypted credential envelope.
- Non-secret settings.
- Declared capabilities.
- Allowed markets/asset classes.
- Priority and fallback rank.
- Operational status.
- Last connection test and last successful fetch.
- Rate-limit policy metadata.

Only SUPER_ADMIN may configure arbitrary custom base URLs. Prevent SSRF: allowlist known provider hosts, reject local/private IP ranges, and never allow untrusted URL redirects to internal services.

## 3. Capability model

Represent capabilities explicitly, e.g.:

- SYMBOL_SEARCH
- QUOTE
- BULK_QUOTE
- OHLC
- HISTORICAL_CANDLES
- COMPANY_PROFILE
- FUNDAMENTALS
- COMPANY_NEWS
- GENERAL_NEWS
- MARKET_STATUS
- CRYPTO_QUOTES
- COMMODITY_QUOTES

Capability is not merely a provider marketing claim. Verify the configured account, endpoint, asset class, market and plan. The UI should hide unsupported actions and show a clear unavailable state.

## 4. Finnhub

Potential read-only capabilities documented in Finnhub's API ecosystem include symbol search, quote, stock candles, company profile, company news, general news and financial data. Endpoint and market availability vary by product plan and coverage.

Official references:
- [Finnhub API documentation](https://finnhub.io/docs/api)
- [Finnhub Python client](https://github.com/Finnhub-Stock-API/finnhub-python)
- [Finnhub OpenAPI specification repository](https://github.com/Finnhub-Stock-API/finnhub-go)

Implementation notes:
- Validate plan entitlements and supported exchange symbols.
- Map canonical instruments to provider symbols.
- Respect request quotas and websocket limits.
- Normalize timestamps and empty/error responses.
- Do not assume company-news coverage is global for every symbol.

## 5. Groww

Groww's official developer API documentation describes live market-data endpoints for quotes and OHLC as well as historical candle APIs. It also includes separate trading/order capabilities; those must not be implemented or called by this application.

Official references:
- [Groww API introduction](https://groww.in/trade-api/docs/curl)
- [Groww live data](https://groww.in/trade-api/docs/curl/live-data)
- [Groww historical candles](https://groww.in/trade-api/docs/curl/backtesting)
- [Groww changelog](https://groww.in/trade-api/docs/curl/changelog)

Implementation notes:
- Use only read-only quote, OHLC and historical-candle functions needed by the platform.
- Do not implement order placement, order modification/cancellation, smart orders, holdings, positions, margin or trading account workflows.
- Use the currently documented historical candle method; an older historical endpoint is marked deprecated in Groww docs.
- Confirm subscription, authentication lifecycle, allowed application use and redistribution rights with Groww.
- The availability of a Groww endpoint does not mean it can be used as an unrestricted public market-data feed.

## 6. Other providers

Alpha Vantage, Twelve Data and Financial Modeling Prep may be added via adapters. Do not promise capability until endpoint, plan, exchange coverage, quota and redistribution terms have been verified for the configured account.

## 7. Normalized data contracts

Quote:

```ts
export type DataMode = 'REALTIME' | 'DELAYED' | 'END_OF_DAY' | 'HISTORICAL' | 'DEMO';

export interface NormalizedQuote {
  instrumentId: string;
  providerConnectionId: string;
  externalSymbol: string;
  currency: string;
  lastPrice: string;
  previousClose?: string;
  open?: string;
  high?: string;
  low?: string;
  volume?: string;
  providerAsOf?: string;
  receivedAt: string;
  dataMode: DataMode;
}
```

Candle:

```ts
export interface NormalizedCandle {
  instrumentId: string;
  providerConnectionId: string;
  interval: string;
  candleAt: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume?: string;
  currency: string;
  dataMode: DataMode;
}
```

Use decimal strings at API boundaries and Prisma Decimal for stored financial values.

## 8. Provider selection and fallback

- Admin chooses primary provider and fallback order for a market/asset class.
- Mapping must exist for the canonical instrument at each provider.
- Never fallback to an unrelated ticker with a similar name.
- Store provider identity for every observation/candle.
- If the fallback data mode differs (e.g. delayed instead of realtime), reflect that in the UI.
- Prevent mixing incompatible adjusted/unadjusted candles without explicit handling.

## 9. Credentials and provider security

- Encrypt credentials using an application encryption key or KMS envelope encryption.
- Never store raw keys in logs, browser payloads, error reports or analytics.
- Do not accept arbitrary host URLs from ordinary admins.
- Validate TLS and provider host allowlists.
- Add per-provider timeout, retry with backoff and circuit breaker.
- Do not retry non-idempotent operations; this product should only implement read-only provider operations.

## 10. Market-data licensing

Before serving any provider data to more than the authorized API account holder, verify:
- Display rights.
- Redistribution rights.
- Real-time vs delayed display rules.
- User count restrictions.
- Caching and retention limits.
- Attribution requirements.
- Derived-data restrictions.
- Commercial use restrictions.

Store the reviewed agreement/plan and approval metadata in admin operations records. The application must not assume that an API credential alone grants redistribution permission.
