# AI Prediction and Instrument-Specific Chat

## 1. Purpose

AI components explain data and generate analytical outlooks. They do not place trades, manage money or issue guaranteed forecasts.

## 2. Prediction labels

- BULLISH
- BEARISH
- NEUTRAL
- UNCERTAIN

Do not use BUY/SELL as product actions. Outlook labels describe analytical direction only.

## 3. Prediction record contract

Every prediction should persist:
- Canonical instrument ID.
- Prediction horizon.
- Outlook label.
- Confidence estimate.
- Optional calibrated probabilities (only when validated).
- Generated timestamp.
- Input data as-of timestamp.
- Data mode and provider source references.
- Model name and version.
- Feature-set version.
- Positive/negative factors.
- Risk/volatility context.
- Explanation.
- Expiry/invalidation timestamp.
- Evaluation metadata, when available.

## 4. Suggested pipeline

```mermaid
flowchart TD
  D[Normalized Historical Data] --> V[Validation and Gap Checks]
  V --> F[Feature Engineering]
  F --> T[Technical Indicator Calculation]
  T --> M[Model Inference]
  N[News/Fundamental Context] --> C[Context Builder]
  M --> C
  C --> O[Outlook + Explanation]
  O --> R[Persist Versioned Prediction]
  R --> U[Chart and Analysis UI]
```

LLM output must not invent the numeric prediction. The model/service returns structured result values; the LLM may explain them using retrieved facts and citations.

## 5. Data and model quality

- Use chronological train/validation/test split.
- Prevent future leakage in indicators and feature labels.
- Account for splits, dividends and instrument changes where relevant.
- Validate outliers and missing candles.
- Keep benchmark comparisons consistent.
- Evaluate multiple horizons separately.
- Track accuracy, precision, recall, F1, calibration and directional performance.
- Backtest only as a research/evaluation methodology; do not expose paper trading or simulated order execution.
- Track model drift and retraining lineage.
- Do not display performance metrics without evaluation period and sample size.

## 6. Chart forecast design

Actual historical candles and forecast regions must be visually distinct.

Show:
- Actual price history.
- Forecast horizon.
- Forecast direction/scenario.
- Uncertainty band where statistically supported.
- Support/resistance zones with calculation method.
- Indicators used.
- Data freshness and model version.

Never draw a precise future price path as if it were observed market data. Use scenario/range representation and a clear FORECAST label.

## 7. Instrument-specific chatbot

Each conversation is associated with a canonical instrument and user.

The chat context builder may retrieve:
- Latest eligible quote and its freshness.
- Selected chart timeframe/date range.
- Historical candles.
- Calculated indicators.
- Latest stored predictions.
- News and sentiment for the instrument.
- Fundamentals with reporting period.
- Saved analysis belonging to that user.

The conversation ID's stored instrument is authoritative. Do not let frontend text change the conversation's instrument context silently.

## 8. Tool boundaries

Allowed backend tools:
- Get instrument quote.
- Get candles.
- Get technical indicators.
- Get prediction details.
- Search relevant news.
- Get fundamentals.
- Create a draft target alert.
- List/manage the user's own target alerts after confirmation.

Forbidden tools:
- Place order.
- Modify/cancel order.
- Transfer funds.
- Access brokerage execution.
- Create trading accounts.
- Execute buy/sell instructions.

The assistant must never claim that it executed a trade.

## 9. Source attribution

AI responses should provide source labels, publisher/provider, timestamp and a link when available. Clearly separate:
- Provider facts.
- Calculated indicators.
- Model forecast.
- LLM-generated explanation.

If source data is unavailable, stale or outside coverage, explain that limitation.

## 10. Safety language

State that outputs are informational research and uncertain estimates. Do not imply guaranteed results or individualized investment advice. Avoid imperative trade instructions. Prefer phrasing such as “the measured indicators currently show…”, “the model's outlook is…”, and “risks/limitations include…”.
