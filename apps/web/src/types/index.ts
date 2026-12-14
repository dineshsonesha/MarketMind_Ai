export type Role = "USER" | "PREMIUM_USER" | "ADMIN" | "SUPER_ADMIN";
export type InstrumentStatus = "PENDING" | "ACTIVE" | "BLOCKED" | "ARCHIVED";
export type AssetType = "EQUITY" | "CRYPTO" | "COMMODITY" | "INDEX" | "ETF" | "FOREX" | "OTHER";
export type DataMode = "REALTIME" | "DELAYED" | "END_OF_DAY" | "HISTORICAL" | "DEMO";
export type MarketOutlook = "BULLISH" | "BEARISH" | "NEUTRAL" | "UNCERTAIN";
export type AlertDirection = "ABOVE" | "BELOW";
export type AlertStatus = "ACTIVE" | "TRIGGERED" | "EXPIRED" | "CANCELLED";
export type ProviderStatus = "ACTIVE" | "INACTIVE" | "ERROR" | "TESTING";

export interface Instrument {
  id: string;
  name: string;
  symbol: string;
  exchange?: string;
  country?: string;
  currency: string;
  assetType: AssetType;
  status: InstrumentStatus;
  description?: string;
  logoUrl?: string;
  sector?: string;
  industry?: string;
  marketCap?: number;
  categories?: CategoryMapping[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryMapping {
  categoryId: string;
  instrumentId: string;
  category: InstrumentCategory;
}

export interface InstrumentCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconKey?: string;
  sortOrder: number;
  isVisible: boolean;
  isActive: boolean;
  _count?: { instruments: number };
}

export interface MarketProvider {
  id: string;
  name: string;
  slug: string;
  displayName: string;
  baseUrl?: string;
  status: ProviderStatus;
  priority: number;
  keyConfigured: boolean;
  capabilities?: ProviderCapability[];
}

export interface ProviderCapability {
  id: string;
  providerId: string;
  capability: string;
  supported: boolean;
}

export interface MarketQuote {
  id?: string;
  instrumentId: string;
  price: number;
  open?: number;
  high?: number;
  low?: number;
  previousClose?: number;
  volume?: number;
  changeAmount?: number;
  changePercent?: number;
  dataMode: DataMode;
  providerAsOf?: string;
  receivedAt: string;
}

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface Prediction {
  id: string;
  instrumentId: string;
  modelVersion: string;
  horizon: string;
  outlook: MarketOutlook;
  confidence?: number;
  trendStrength?: number;
  volatility?: string;
  explanation?: string;
  positiveFactors: string[];
  negativeFactors: string[];
  riskFactors: string[];
  dataAsOf: string;
  expiresAt?: string;
  createdAt: string;
}

export interface Watchlist {
  id: string;
  userId: string;
  name: string;
  items: WatchlistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistItem {
  id: string;
  watchlistId: string;
  instrumentId: string;
  instrument: Instrument;
  addedAt: string;
}

export interface TargetAlert {
  id: string;
  userId: string;
  instrumentId: string;
  instrument?: Instrument;
  targetPrice: number;
  direction: AlertDirection;
  status: AlertStatus;
  note?: string;
  triggeredAt?: string;
  createdAt: string;
}

export interface AIMessage {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  sources?: any[];
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  headline: string;
  summary?: string;
  source?: string;
  sourceUrl?: string;
  publishedAt: string;
  sentiment?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
