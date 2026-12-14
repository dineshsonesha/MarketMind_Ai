import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency = "INR", compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
    if (Math.abs(value) >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
    if (Math.abs(value) >= 1e3) return `₹${(value / 1e3).toFixed(2)} K`;
    return `₹${value.toFixed(2)}`;
  }
  return `₹${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export function formatPercent(value: number, showSign = true): string {
  const sign = showSign && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}

export function getChangeColor(value: number): string {
  if (value > 0) return "text-positive";
  if (value < 0) return "text-negative";
  return "text-text-secondary";
}

export function getOutlookColor(outlook: string): string {
  switch (outlook) {
    case "BULLISH": return "text-positive";
    case "BEARISH": return "text-negative";
    case "NEUTRAL": return "text-text-secondary";
    case "UNCERTAIN": return "text-warning";
    default: return "text-text-secondary";
  }
}

export function getOutlookBg(outlook: string): string {
  switch (outlook) {
    case "BULLISH": return "bg-positive-muted text-positive";
    case "BEARISH": return "bg-negative-muted text-negative";
    case "NEUTRAL": return "bg-elevated text-text-secondary";
    case "UNCERTAIN": return "bg-amber-500/10 text-warning";
    default: return "bg-elevated text-text-secondary";
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "ACTIVE": return "text-positive";
    case "BLOCKED": return "text-negative";
    case "PENDING": return "text-warning";
    case "ARCHIVED": return "text-text-muted";
    default: return "text-text-secondary";
  }
}

export function timeAgo(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
