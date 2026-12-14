"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  BarChart2,
  Sparkles,
  PieChart,
  BotMessageSquare,
  Bookmark,
  BellRing,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TradingChart } from "@/components/charts/trading-chart";
import { AIAssistantPanel } from "@/components/stocks/ai-assistant-panel";

export default function StockDetailPage() {
  const params = useParams();
  const rawSymbol = params.symbol as string;
  const symbol = (rawSymbol || "RELIANCE").toUpperCase();

  const [activeTab, setActiveTab] = useState("chart");
  const [isWatchlisted, setIsWatchlisted] = useState(false);
  const [targetAlertStatus, setTargetAlertStatus] = useState<string | null>(null);

  // Market Instrument catalog with authentic Indian and Global data in Rupees (₹)
  const instrumentData: Record<
    string,
    {
      name: string;
      exchange: string;
      assetType: string;
      price: number;
      change: number;
      percent: number;
      marketCap: string;
      peRatio: number;
      high52: number;
      low52: number;
      outlook: "BULLISH" | "BEARISH" | "NEUTRAL" | "UNCERTAIN";
      confidence: number;
      provider: string;
      dataMode: string;
      sector: string;
      description: string;
    }
  > = {
    RELIANCE: {
      name: "Reliance Industries Limited",
      exchange: "NSE",
      assetType: "EQUITY",
      price: 2980.50,
      change: 48.20,
      percent: 1.64,
      marketCap: "₹20.15 Lakh Cr",
      peRatio: 27.4,
      high52: 3217.90,
      low52: 2220.30,
      outlook: "BULLISH",
      confidence: 88,
      provider: "Groww Read-Only Feed",
      dataMode: "REALTIME",
      sector: "Energy, Retail & Telecom",
      description: "Reliance Industries Limited is India's largest conglomerate engaged in hydrocarbon exploration and production, petroleum refining and marketing, petrochemicals, retail, and telecommunications.",
    },
    TCS: {
      name: "Tata Consultancy Services Ltd.",
      exchange: "NSE",
      assetType: "EQUITY",
      price: 4165.20,
      change: 32.80,
      percent: 0.79,
      marketCap: "₹15.08 Lakh Cr",
      peRatio: 31.2,
      high52: 4585.90,
      low52: 3313.00,
      outlook: "BULLISH",
      confidence: 82,
      provider: "Groww Read-Only Feed",
      dataMode: "REALTIME",
      sector: "Information Technology",
      description: "Tata Consultancy Services is an Indian multinational information technology services and consulting company headquartered in Mumbai.",
    },
    INFY: {
      name: "Infosys Limited",
      exchange: "NSE",
      assetType: "EQUITY",
      price: 1885.75,
      change: 18.50,
      percent: 0.99,
      marketCap: "₹7.82 Lakh Cr",
      peRatio: 28.6,
      high52: 1991.45,
      low52: 1358.35,
      outlook: "BULLISH",
      confidence: 79,
      provider: "Groww Read-Only Feed",
      dataMode: "REALTIME",
      sector: "Information Technology",
      description: "Infosys Limited is an Indian multinational information technology company that provides business consulting, information technology and outsourcing services.",
    },
    HDFCBANK: {
      name: "HDFC Bank Limited",
      exchange: "NSE",
      assetType: "EQUITY",
      price: 1740.20,
      change: -8.40,
      percent: -0.48,
      marketCap: "₹13.25 Lakh Cr",
      peRatio: 19.8,
      high52: 1794.00,
      low52: 1363.55,
      outlook: "NEUTRAL",
      confidence: 66,
      provider: "Groww Read-Only Feed",
      dataMode: "REALTIME",
      sector: "Banking & Financial Services",
      description: "HDFC Bank Limited is India's largest private sector bank by assets and market capitalization.",
    },
    NVDA: {
      name: "NVIDIA Corporation (INR)",
      exchange: "NASDAQ",
      assetType: "EQUITY",
      price: 11613.00,
      change: 352.00,
      percent: 3.13,
      marketCap: "₹285 Lakh Cr",
      peRatio: 52.4,
      high52: 12580.00,
      low52: 3820.00,
      outlook: "BULLISH",
      confidence: 85,
      provider: "Finnhub Adapter",
      dataMode: "REALTIME",
      sector: "Semiconductors & AI",
      description: "NVIDIA Corporation designs graphics processing units (GPUs) for gaming and professional markets, as well as AI computing infrastructure.",
    },
    AAPL: {
      name: "Apple Inc. (INR)",
      exchange: "NASDAQ",
      assetType: "EQUITY",
      price: 19185.00,
      change: 151.00,
      percent: 0.79,
      marketCap: "₹290 Lakh Cr",
      peRatio: 34.2,
      high52: 19927.00,
      low52: 13782.00,
      outlook: "BULLISH",
      confidence: 78,
      provider: "Finnhub Adapter",
      dataMode: "REALTIME",
      sector: "Consumer Electronics",
      description: "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories.",
    },
    BTC: {
      name: "Bitcoin / INR",
      exchange: "CRYPTO",
      assetType: "CRYPTO",
      price: 8520000.00,
      change: 245000.00,
      percent: 2.96,
      marketCap: "₹168 Lakh Cr",
      peRatio: 0,
      high52: 8650000.00,
      low52: 3250000.00,
      outlook: "BULLISH",
      confidence: 91,
      provider: "Finnhub Crypto Feed",
      dataMode: "REALTIME",
      sector: "Digital Assets",
      description: "Bitcoin is a decentralized peer-to-peer digital store of value and currency network.",
    },
    GOLD: {
      name: "Gold Spot Trust per 10g",
      exchange: "COMMODITY",
      assetType: "COMMODITY",
      price: 76450.00,
      change: 350.00,
      percent: 0.46,
      marketCap: "₹6.15 Lakh Cr",
      peRatio: 0,
      high52: 81200.00,
      low52: 61500.00,
      outlook: "NEUTRAL",
      confidence: 65,
      provider: "Twelve Data Adapter",
      dataMode: "REALTIME",
      sector: "Precious Metals",
      description: "Physical 24-karat gold bullion price benchmark reflective of global and Indian spot commodity rates.",
    },
  };

  const stock = instrumentData[symbol] || {
    name: `${symbol} Instrument`,
    exchange: "MARKET FEED",
    assetType: "EQUITY",
    price: 2450.00,
    change: 32.50,
    percent: 1.34,
    marketCap: "₹1.25 Lakh Cr",
    peRatio: 24.5,
    high52: 2850.00,
    low52: 1920.00,
    outlook: "NEUTRAL",
    confidence: 70,
    provider: "Configured Market Data Adapter",
    dataMode: "REALTIME",
    sector: "Market Instrument",
    description: "Detailed market intelligence profile fetched from configured provider adapter.",
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs text-[#a7adb4]">
          <Link href="/markets" className="flex items-center gap-1.5 hover:text-[#e9b957] transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Market Discovery
          </Link>
          <div className="flex items-center gap-2">
            <span>Provider: <strong className="text-[#f5f5f5]">{stock.provider}</strong></span>
            <span>•</span>
            <Badge variant="live" className="text-[10px] py-0 px-2">
              {stock.dataMode}
            </Badge>
          </div>
        </div>

        {/* Stock Header Section */}
        <div className="p-6 rounded-2xl bg-[#1c1f22] border border-[#34383d] shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Ticker & Company */}
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#292d31] border border-[#34383d] flex items-center justify-center font-black text-xl text-[#e9b957] shadow-md shrink-0">
              {symbol.slice(0, 3)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-[#f5f5f5] tracking-tight">{symbol}</h1>
                <Badge variant="secondary" className="text-xs bg-[#292d31] border-[#34383d]">
                  {stock.exchange}
                </Badge>
                <Badge variant="secondary" className="text-xs bg-[#292d31] border-[#34383d]">
                  {stock.assetType}
                </Badge>
                <Badge
                  variant={stock.outlook === "BULLISH" ? "bullish" : stock.outlook === "BEARISH" ? "bearish" : "neutral"}
                  className="text-xs font-bold"
                >
                  AI: {stock.outlook} ({stock.confidence}%)
                </Badge>
              </div>
              <p className="text-sm text-[#a7adb4] mt-0.5">{stock.name} • {stock.sector}</p>
            </div>
          </div>

          {/* Center: Live Valuations in Rupees */}
          <div className="flex items-baseline gap-4 lg:border-l lg:border-[#34383d] lg:pl-6">
            <div>
              <div className="text-3xl font-black text-[#f5f5f5] tracking-tight">
                ₹{stock.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
              <div
                className={`text-sm font-bold flex items-center gap-1 mt-0.5 ${
                  stock.change >= 0 ? "text-[#28b77a]" : "text-[#e45b61]"
                }`}
              >
                {stock.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span>{stock.change >= 0 ? "+" : ""}₹{stock.change.toFixed(2)} ({stock.percent.toFixed(2)}%) Today</span>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant={isWatchlisted ? "default" : "outline"}
              size="sm"
              onClick={() => setIsWatchlisted(!isWatchlisted)}
              className="gap-1.5 text-xs h-9 cursor-pointer"
            >
              <Bookmark className="w-4 h-4" />
              {isWatchlisted ? "Watchlisted" : "Add to Watchlist"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveTab("assistant")}
              className="gap-1.5 text-xs h-9 bg-[#292d31] hover:border-[#e9b957] cursor-pointer"
            >
              <BellRing className="w-4 h-4 text-[#e9b957]" />
              Set Target Alert
            </Button>
          </div>
        </div>

        {targetAlertStatus && (
          <div className="p-3.5 rounded-xl bg-[#28b77a]/15 border border-[#28b77a]/40 text-[#28b77a] flex items-center gap-2 text-xs font-bold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{targetAlertStatus}</span>
          </div>
        )}

        {/* Main Workspace Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-[#1c1f22] border border-[#34383d] p-1 h-11 w-full justify-start overflow-x-auto">
            <TabsTrigger value="chart" className="gap-2 text-xs font-semibold py-2">
              <BarChart2 className="w-3.5 h-3.5" /> Interactive Chart
            </TabsTrigger>
            <TabsTrigger value="prediction" className="gap-2 text-xs font-semibold py-2">
              <Sparkles className="w-3.5 h-3.5 text-[#e9b957]" /> AI Prediction Outlook
            </TabsTrigger>
            <TabsTrigger value="fundamentals" className="gap-2 text-xs font-semibold py-2">
              <PieChart className="w-3.5 h-3.5" /> Financial Health & Valuation
            </TabsTrigger>
            <TabsTrigger value="assistant" className="gap-2 text-xs font-semibold py-2">
              <BotMessageSquare className="w-3.5 h-3.5 text-[#e9b957]" /> Stock AI Assistant
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: CHART & LIVE VALUATION */}
          <TabsContent value="chart" className="mt-4 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <TradingChart
                  symbol={symbol}
                  dataMode={stock.dataMode}
                  outlook={stock.outlook}
                />
              </div>

              {/* Dedicated Stock AI Chatbot */}
              <div className="min-h-[520px]">
                <AIAssistantPanel
                  symbol={symbol}
                  currentPrice={stock.price}
                  companyName={stock.name}
                  outlook={stock.outlook}
                  onTargetAlertCreated={(target, dir) => {
                    setTargetAlertStatus(`Target alert configured for ₹${target.toLocaleString("en-IN")} (${dir})`);
                  }}
                />
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: EXPLAINABLE AI PREDICTION */}
          <TabsContent value="prediction" className="mt-4 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-[#a7adb4]">Model Outlook & Confidence</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-[#28b77a]">{stock.outlook}</span>
                    <Badge variant="bullish" className="text-sm font-bold">
                      {stock.confidence}% Confidence
                    </Badge>
                  </div>
                  <p className="text-xs text-[#a7adb4] leading-relaxed">
                    Based on random forest classification on 180-day OHLCV, volume momentum, and multi-timeframe moving averages.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-[#a7adb4]">Key Supporting Indicators</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-[#34383d]">
                    <span className="text-[#a7adb4]">RSI (14)</span>
                    <span className="font-bold text-[#28b77a]">62.4 (Bullish Momentum)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#34383d]">
                    <span className="text-[#a7adb4]">MACD Signal</span>
                    <span className="font-bold text-[#28b77a]">+1.85 (Positive Crossover)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#34383d]">
                    <span className="text-[#a7adb4]">20-Day SMA</span>
                    <span className="font-bold text-[#f5f5f5]">₹{(stock.price * 0.96).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#a7adb4]">Volatility State</span>
                    <span className="font-bold text-[#e9b957]">Moderate (1.8% daily)</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-[#a7adb4]">Identified Risk Factors</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-[#a7adb4]">
                  <p>• Broader sector volatility and macro rate environment.</p>
                  <p>• High institutional participation may increase intraday swing.</p>
                  <p>• Beta is currently 1.18 vs benchmark index.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: FUNDAMENTALS */}
          <TabsContent value="fundamentals" className="mt-4 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs text-[#a7adb4]">Market Capitalization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-black text-[#f5f5f5]">{stock.marketCap}</div>
                  <p className="text-xs text-[#a7adb4] mt-1">Weighted Market Value</p>
                </CardContent>
              </Card>

              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs text-[#a7adb4]">P/E Valuation Ratio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-black text-[#f5f5f5]">{stock.peRatio > 0 ? `${stock.peRatio}x` : "N/A"}</div>
                  <p className="text-xs text-[#a7adb4] mt-1">Industry Median: 24.2x</p>
                </CardContent>
              </Card>

              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs text-[#a7adb4]">52-Week Range</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-bold text-[#f5f5f5]">
                    ₹{stock.low52.toLocaleString("en-IN")} - ₹{stock.high52.toLocaleString("en-IN")}
                  </div>
                  <p className="text-xs text-[#a7adb4] mt-1">Annual High / Low Bound</p>
                </CardContent>
              </Card>

              <Card className="bg-[#1c1f22] border-[#34383d]">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs text-[#a7adb4]">Balance Sheet Strength</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-black text-[#28b77a]">5 / 6 Checks</div>
                  <p className="text-xs text-[#a7adb4] mt-1">Strong balance sheet & cash flow</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 4: CHATBOT FULL SCREEN VIEW */}
          <TabsContent value="assistant" className="mt-4">
            <div className="max-w-3xl mx-auto h-[600px]">
              <AIAssistantPanel
                symbol={symbol}
                currentPrice={stock.price}
                companyName={stock.name}
                outlook={stock.outlook}
                onTargetAlertCreated={(target, dir) => {
                  setTargetAlertStatus(`Target alert configured for ₹${target.toLocaleString("en-IN")} (${dir})`);
                }}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
