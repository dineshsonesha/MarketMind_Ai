# Application
NODE_ENV=development
WEB_URL=http://localhost:3000
API_URL=http://localhost:4000
API_PORT=4000

# Database / cache
DATABASE_URL=mongodb://localhost:27017/marketmind
REDIS_URL=redis://localhost:6379

# Clerk (use test keys locally; never commit real keys)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_replace_me
CLERK_SECRET_KEY=sk_test_replace_me
CLERK_WEBHOOK_SECRET=whsec_replace_me

# Encryption key for provider credentials (use KMS/envelope encryption in production)
PROVIDER_CREDENTIAL_ENCRYPTION_KEY=replace_with_32_byte_base64_key

# AI providers (optional until configured)
LLM_PROVIDER=mock
LLM_API_KEY=replace_me
LLM_MODEL=replace_me

# ML service (optional)
ML_SERVICE_URL=http://localhost:8000
ML_SERVICE_API_KEY=replace_me

# Optional email (only for user-enabled target-alert delivery)
EMAIL_PROVIDER=disabled
EMAIL_API_KEY=replace_me
EMAIL_FROM=alerts@example.com

# Market data credentials should be stored through the protected admin/provider configuration
# UI/env placeholders below are for local adapter tests only; production secrets belong in a secret manager.
FINNHUB_API_KEY=
GROWW_ACCESS_TOKEN=
ALPHA_VANTAGE_API_KEY=
TWELVE_DATA_API_KEY=
FMP_API_KEY=

# Feature modes
ENABLE_DEMO_DATA=true
ALLOW_PROVIDER_DATA_REDISPLAY=false
