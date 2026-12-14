# Admin Workflows

## 1. Provider onboarding

1. Admin opens `/admin/providers`.
2. Selects a provider template (Finnhub, Groww, Alpha Vantage, Twelve Data, etc.).
3. Enters required credentials in a protected form.
4. Backend encrypts secrets before persistence.
5. Admin selects supported market/asset scope and data capabilities.
6. Admin tests the connection.
7. Backend stores test result, latency, timestamp and safe error metadata.
8. Admin activates the connection only after success and rights review.
9. Provider becomes available to sync jobs and instrument import.

Do not expose decrypted credentials after save. For secret updates, show “credential configured” and offer a replace action, never the old secret.

## 2. Instrument discovery and import

1. Admin chooses a provider.
2. Selects market/exchange/asset scope supported by that provider.
3. Searches provider's instrument catalog.
4. Backend maps result to a canonical instrument candidate.
5. Duplicate resolution checks exchange + symbol, ISIN and provider identifiers where available.
6. Admin previews metadata and source.
7. Admin selects instruments and optional categories.
8. Backend creates/updates Instrument and InstrumentProviderMapping transactionally.
9. New import is PENDING by default unless an authorized bulk rule is configured.
10. Admin reviews and activates.

## 3. Category management

- Create category with name, unique slug, description, icon key, visibility and sort order.
- Assign multiple instruments.
- Allow one instrument in multiple categories.
- Archive rather than hard-delete categories with references.
- Do not use categories as the asset type field.

Examples: Healthcare, Technology, Gold, Bitcoin, Banking, Energy. Gold can contain a commodity spot/future, ETF or other supported instrument; Bitcoin should reference actual configured crypto instruments/pairs.

## 4. Instrument state behavior

| Status | Public search | Detail/chart | New alerts | Admin access |
|---|---|---|---|---|
| PENDING | Hidden | Hidden | No | Yes |
| ACTIVE | Visible | Available if data exists | Yes if feed supports it | Yes |
| BLOCKED | Hidden | Access denied/blocked state | No | Yes |
| ARCHIVED | Hidden | Historical-only access only if explicitly allowed | No | Yes |

A status change must invalidate relevant caches and search indexes promptly. Backend checks remain authoritative.

## 5. Provider/instrument health

Admin should see:
- Last successful request.
- Last failure.
- Failure count.
- Rate-limit/backoff state.
- Supported capabilities.
- Most recent data timestamp.
- Active mappings.
- Instruments with no fresh data.

Avoid claiming “LIVE” from the provider connection state alone. Each quote's data mode and timestamp determine the user's freshness display.

## 6. Admin audit

Audit create/update/activate/deactivate/test/import/assign/block/archive/role-change operations. Store actor, action, target, timestamp, safe metadata and outcome. Never store plaintext credentials or full sensitive provider payloads in the audit log.
