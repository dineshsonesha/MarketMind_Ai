# UI/UX Design System

## 1. Visual product direction

The uploaded Simply Wall St screenshots are a visual reference for dense but organized financial information: strong page hierarchy, portfolio-level overview, large performance charts, metric strips, allocation/health visuals, readable instrument tables, news feeds, mini charts and research panels.

Translate these patterns into an original chart-first research application. Do not copy Simply Wall St branding, logo, exact page layouts, proprietary illustrations, wording or assets.

## 2. Core shell

### Desktop
- Left sidebar: Dashboard, Markets, Categories, Stock Analysis, Watchlist, AI Assistant, Research & News, Screener, Target Alerts, Settings.
- Top bar: global instrument search, market selector/status, data connection indicator, target alert indicator and user menu.
- Main content: page-specific workspace.
- Optional right contextual panel: AI assistant or instrument details where useful.

### Mobile
- Compact top bar and bottom navigation or accessible menu.
- No persistent desktop-width sidebar.
- Convert side panels into full-height drawers or tabs.
- Keep chart controls touch-accessible.

## 3. Color tokens

The initial CSS tokens are in [`../styles/design-tokens.css`](../styles/design-tokens.css).

Use one token source. Avoid hardcoding new color hex values within individual components.

## 4. Typography

| Role | Desktop | Mobile guidance |
|---|---:|---:|
| Hero heading | 36–48px | 30–36px |
| Page heading | 28–34px | 24–30px |
| Section heading | 20–24px | 20–22px |
| Card/component heading | 16–19px | 16–18px |
| Body | 14–16px | Prefer 16px |
| Dense table | 13–15px | Avoid shrinking; use responsive row cards |
| Supporting metadata | 12–13px | 12–13px |

Do not use 10px/11px for ordinary information. Use tabular numerals for prices, percentages and timestamps.

## 5. Spacing and surfaces

- Use an 8px spacing rhythm.
- Page content max width should be appropriate to the data density; do not arbitrarily constrain a chart workspace.
- Use consistent 12–16px panel padding and 16–24px section gaps.
- Use borders and subtle surface contrast rather than shadows around every block.
- Avoid turning all content into identical cards.
- Use cards only where there is a meaningful grouping.

## 6. Page-specific layout principles

### Dashboard
Portfolio-style information architecture without trading balances: market index performance, tracked instruments, watchlist summary, research activity, outlook distribution, target-alert status and recent news.

### Stock analysis workspace
The chart is the dominant element. On a typical desktop layout, allocate roughly two-thirds of the analysis workspace to the chart and chart controls. Keep the current quote and data freshness prominent. Put indicator panels below the chart and AI insights in a side panel or tab. Do not shrink the chart into a small card.

### AI assistant
Instrument identity must remain visible. Show sources and timestamps. Keep the chat readable with appropriate message width and spacing. Use suggested question chips sparingly.

### Category explorer
Dynamic admin-managed categories with instrument tables/cards, mini charts and category-level summary.

### Research feed
Use a varied layout of news cards, narrative summaries and compact chart previews. Do not create one endless column of identical cards.

### Admin
Use functional tables, filter bars, clear status chips and contextual detail panels. Provider secrets must never be displayed after saving.

## 7. Data visualization rules

- Always label axes, currency, time interval and range.
- Use green/red for positive/negative movement but include signs/text as well.
- Distinguish historical actual data from forecast regions visually and in the legend.
- Show missing data rather than drawing fabricated connecting lines.
- Display provider, data mode and timestamp near the chart/quote.
- Avoid 3D charts and decorative gauges that obscure actual values.
- Provide tooltips and accessible text summaries.

## 8. Interaction states

Every data-driven component needs loading, empty, error, stale-data and success states where applicable. Buttons and menu items must perform the action their label promises.

## 9. Component reuse rules

Build one shared implementation for common concerns: PageHeader, AppSidebar, Topbar, InstrumentHeader, QuoteSummary, ChartToolbar, StockChart, IndicatorPanel, OutlookPanel, AIChatPanel, WatchlistTable, TargetAlertForm, TargetAlertList, NewsItem, DataTable, EmptyState, ErrorState, LoadingSkeleton and ConfirmDialog.

Do not create duplicates with slightly different names. Page layouts may differ when the workflows genuinely differ.

## 10. Visual QA gate

Capture and inspect actual browser screenshots at 1440, 1280, 1024, 768, 390 and 360 CSS pixels. Fix text size, overflow, chart clipping, wrapping, contrast, table usability and panel collisions before declaring a page complete.
