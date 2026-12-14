# Target-Only Alert Engine

## 1. Product rule

**Only notify a user when a target-price condition explicitly configured by that user has actually triggered.** No generic market alerts, daily digests, news alerts, “approaching target” alerts or automatic prediction-signal notifications.

## 2. Initial supported conditions

- `CROSSES_ABOVE`: previous qualifying price is below target and new qualifying price is at/above target.
- `CROSSES_BELOW`: previous qualifying price is above target and new qualifying price is at/below target.

The first version is one-time by default. Rearming requires an explicit user action.

## 3. Creation flow

1. User chooses an ACTIVE instrument.
2. User enters a target price and direction, or asks the stock chatbot to prepare one.
3. If chatbot intent is ambiguous, ask a clarification question.
4. Show a confirmation summary: instrument, currency, target, direction, expiry and delivery channel.
5. User confirms.
6. Backend validates active instrument, valid price, supported data feed and user ownership.
7. Persist alert as ACTIVE.

The LLM may parse a request and draft an alert. The backend validates and persists only after confirmation. Never let the LLM decide that a trigger has occurred.

## 4. Trigger logic

For `CROSSES_ABOVE`:

```text
previousPrice < targetPrice AND currentPrice >= targetPrice
```

For `CROSSES_BELOW`:

```text
previousPrice > targetPrice AND currentPrice <= targetPrice
```

A price that is merely near the target does not trigger. Equality handling for initial observations must be explicitly designed; do not trigger simply because the first observation is already beyond the threshold unless the product specification intentionally adds a separate “already beyond target” condition.

## 5. Evaluation requirements

- Evaluate only validated observations from allowed provider mappings.
- Require suitable freshness and market-data mode for the alert's configured policy.
- Store the observation and source provider used.
- Process observations in deterministic time order per instrument/provider stream.
- Use idempotency key/event key.
- Prevent parallel workers from firing the same alert twice (transaction/row lock or equivalent atomic compare-and-set).
- Do not use stale/cached data as if it were a new trigger event.
- Handle market gaps and price jumps across the target: a crossing between two observed eligible prices counts; record the observed price and observation time, not an invented target execution.
- If no qualifying quote is available, keep alert active and expose data-health status; do not fabricate a result.

## 6. State machine

```mermaid
stateDiagram-v2
  [*] --> ACTIVE: User confirms
  ACTIVE --> TRIGGERED: Condition crossed
  ACTIVE --> PAUSED: User pauses
  PAUSED --> ACTIVE: User resumes
  ACTIVE --> EXPIRED: Expiry reached
  ACTIVE --> CANCELLED: User cancels
  PAUSED --> CANCELLED: User cancels
  TRIGGERED --> ACTIVE: Explicit rearm
  TRIGGERED --> [*]: Remains one-time
```

## 7. Notification policy

Allowed channels only when user enabled them:
- In-app.
- Email.
- Browser push.

Each notification references one immutable AlertEvent. Enforce unique `(alertEventId, channel)` to avoid duplicates.

Notification fields should include:
- Instrument name/symbol.
- Configured target and direction.
- Observed price.
- Quote observation timestamp.
- Provider/data mode.
- Link to instrument chart.
- Link to the instrument chatbot.

## 8. Chatbot behavior after trigger

The assistant may explain the triggered event when the user opens the notification or asks about it. Do not send an additional generic AI message automatically. Example: “Your configured target for [instrument] was crossed in the latest eligible observation. The observed quote was [price] at [time]. Here is the chart and current indicator context.”

## 9. Required tests

- Above crossing triggers once.
- Below crossing triggers once.
- Price approaching does not trigger.
- Price moving away does not trigger.
- Duplicate observation does not create duplicate event.
- Concurrent workers do not double-fire.
- Stale observation does not trigger.
- BLOCKED instrument cannot create a new alert.
- Paused/cancelled/expired alert does not trigger.
- Triggered one-time alert does not repeat unless rearmed.
- Notifications only use selected enabled channels.
