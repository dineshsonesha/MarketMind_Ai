:root {
  color-scheme: dark;
  --mm-bg: #151719;
  --mm-surface-1: #1c1f22;
  --mm-surface-2: #222529;
  --mm-surface-3: #292d31;
  --mm-text-primary: #f5f5f5;
  --mm-text-secondary: #a7adb4;
  --mm-text-muted: #7e8790;
  --mm-border: #34383d;
  --mm-accent: #e9b957;
  --mm-accent-hover: #f2ca73;
  --mm-positive: #28b77a;
  --mm-negative: #e45b61;
  --mm-warning: #e9b957;
  --mm-info: #6ea8df;

  --mm-font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mm-text-xs: 0.75rem;
  --mm-text-sm: 0.875rem;
  --mm-text-base: 1rem;
  --mm-text-lg: 1.125rem;
  --mm-text-xl: 1.25rem;
  --mm-text-2xl: 1.5rem;
  --mm-text-3xl: 1.875rem;
  --mm-text-4xl: 2.25rem;

  --mm-space-1: 0.25rem;
  --mm-space-2: 0.5rem;
  --mm-space-3: 0.75rem;
  --mm-space-4: 1rem;
  --mm-space-5: 1.25rem;
  --mm-space-6: 1.5rem;
  --mm-space-8: 2rem;
  --mm-space-10: 2.5rem;
  --mm-space-12: 3rem;

  --mm-radius-sm: 0.375rem;
  --mm-radius-md: 0.625rem;
  --mm-radius-lg: 0.875rem;
  --mm-radius-xl: 1.125rem;
  --mm-shadow-panel: 0 8px 28px rgba(0, 0, 0, 0.18);
  --mm-content-max: 90rem;
  --mm-sidebar-width: 16rem;
  --mm-topbar-height: 4rem;
}

[data-theme="light"] {
  color-scheme: light;
  --mm-bg: #f3f0e7;
  --mm-surface-1: #fffdf7;
  --mm-surface-2: #f8f5ec;
  --mm-surface-3: #eee9dc;
  --mm-text-primary: #202326;
  --mm-text-secondary: #59616a;
  --mm-text-muted: #737b82;
  --mm-border: #ddd7c9;
  --mm-accent: #b98524;
  --mm-accent-hover: #9e6d16;
  --mm-positive: #168759;
  --mm-negative: #c5444b;
  --mm-warning: #b98524;
  --mm-info: #286ea8;
}

html { font-family: var(--mm-font-sans); background: var(--mm-bg); color: var(--mm-text-primary); }
body { font-size: var(--mm-text-base); line-height: 1.5; }
.tabular-nums { font-variant-numeric: tabular-nums; }
