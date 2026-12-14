"use client";

import { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  ArrowUpRight,
  BellRing,
  Sparkles,
  PieChart,
  FolderTree,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const [selectedMarket] = useState("INDIAN & GLOBAL");

  // Key Analytical Market Indices
  const marketIndices = [
    { symbol: "NIFTY 50", name: "NSE Nifty 50 Index", price: 24320.10, change: 124.50, changePercent: 0.51, mode: "REALTIME", isIndex: true },
    { symbol: "SENSEX", name: "BSE Sensex Index", price: 79800.50, change: 380.20, changePercent: 0.48, mode: "REALTIME", isIndex: true },
    { symbol: "BANK NIFTY", name: "Nifty Bank Index", price: 52140.80, change: -110.40, changePercent: -0.21, mode: "REALTIME", isIndex: true },
    { symbol: "BTC / INR", name: "Bitcoin in INR", price: 8520000.00, change: 245000.00, changePercent: 2.96, mode: "REALTIME", isIndex: false },
    { symbol: "GOLD 24K", name: "Gold Spot per 10g", price: 76450.00, change: 350.00, changePercent: 0.46, mode: "REALTIME", isIndex: false },
  ];

  // Research Intelligence Stats
  const researchStats = [
    { label: "Monitored Instruments", value: "48", note: "Across 8 Categories", icon: Layers, color: "text-[#e9b957]" },
    { label: "Bullish Outlooks", value: "27", note: "56.2% of Tracked", icon: TrendingUp, color: "text-[#28b77a]" },
    { label: "Bearish Outlooks", value: "11", note: "22.9% of Tracked", icon: TrendingDown, color: "text-[#e45b61]" },
    { label: "Neutral / Uncertain", value: "10", note: "20.8% High Volatility", icon: Activity, color: "text-[#a7adb4]" },
    { label: "Active Target Alerts", value: "6", note: "Deterministic Triggers", icon: BellRing, color: "text-amber-400" },
  ];

  // Top Analyzed Stocks with real Indian & global prices in Rupees
  const featuredStocks = [
    { symbol: "RELIANCE", name: "Reliance Industries Ltd.", category: "Energy & Conglomerate", price: 2980.50, change: 48.20, percent: 1.64, outlook: "BULLISH", confidence: 88 },
    { symbol: "TCS", name: "Tata Consultancy Services", category: "Technology", price: 4165.20, change: 32.80, percent: 0.79, outlook: "BULLISH", confidence: 82 },
    { symbol: "INFY", name: "Infosys Limited", category: "Technology", price: 1885.75, change: 18.50, percent: 0.99, outlook: "BULLISH", confidence: 79 },
    { symbol: "HDFCBANK", name: "HDFC Bank Limited", category: "Banking & Finance", price: 1740.20, change: -8.40, percent: -0.48, outlook: "NEUTRAL", confidence: 66 },
    { symbol: "TATAMOTORS", name: "Tata Motors Passenger Vehicles", category: "Automobile", price: 975.40, change: 14.60, percent: 1.52, outlook: "BULLISH", confidence: 84 },
    { symbol: "NVDA", name: "NVIDIA Corp. (INR)", category: "Technology", price: 11613.00, change: 352.00, percent: 3.13, outlook: "BULLISH", confidence: 85 },
    { symbol: "BTC", name: "Bitcoin / INR", category: "Cryptocurrency", price: 8520000.00, change: 245000.00, percent: 2.96, outlook: "BULLISH", confidence: 91 },
    { symbol: "GOLD", name: "Gold Spot Trust", category: "Commodities", price: 76450.00, change: 350.00, percent: 0.46, outlook: "NEUTRAL", confidence: 65 },
  ];

  // Categories Preview
  const categories = [
    { name: "Banking & Finance", slug: "banking", count: 19, change: "+0.8%", outlook: "BULLISH" },
    { name: "Technology & IT", slug: "technology", count: 28, change: "+2.4%", outlook: "BULLISH" },
    { name: "Energy & Power", slug: "energy", count: 14, change: "+1.6%", outlook: "BULLISH" },
    { name: "Automobile & EV", slug: "automobile", count: 12, change: "+1.9%", outlook: "BULLISH" },
    { name: "Commodities & Gold", slug: "gold", count: 8, change: "+0.5%", outlook: "NEUTRAL" },
    { name: "Crypto & Digital Assets", slug: "crypto", count: 6, change: "+3.1%", outlook: "BULLISH" },
  ];

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Dashboard Header - Clean, No Admin Button */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#34383d]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#f5f5f5] tracking-tight">
                Market Research & Intelligence
              </h1>
              <Badge variant="live" className="text-[10px]">
                LIVE FEED
              </Badge>
            </div>
            <p className="text-sm text-[#a7adb4]">
              Comprehensive financial architecture with AI-driven market outlooks and deterministic target monitoring in Rupees (₹).
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/screener">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs hover:border-[#e9b957]">
                <Sparkles className="w-3.5 h-3.5 text-[#e9b957]" />
                Stock Screener
              </Button>
            </Link>
            <Link href="/alerts">
              <Button size="sm" className="gap-1.5 text-xs bg-[#e9b957] text-[#151719] font-bold hover:bg-[#d4a543]">
                <BellRing className="w-3.5 h-3.5" />
                Target Alerts
              </Button>
            </Link>
          </div>
        </div>

        {/* Global & Indian Market Indices Bar */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#a7adb4] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[#e9b957]" />
              Major Market Benchmarks
            </h2>
            <span className="text-xs text-[#6b7280]">All values updated as of market tick</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {marketIndices.map((idx) => (
              <div
                key={idx.symbol}
                className="p-3.5 rounded-xl bg-[#1c1f22] border border-[#34383d] shadow-sm hover:border-[#e9b957]/40 transition-all"
              >
                <div className="flex items-center justify-between text-xs text-[#a7adb4] mb-1">
                  <span className="font-bold text-[#f5f5f5]">{idx.symbol}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#292d31]">{idx.mode}</span>
                </div>
                <div className="text-base font-extrabold text-[#f5f5f5]">
                  {idx.isIndex ? "" : "₹"}{idx.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
                <div
                  className={`text-xs font-semibold flex items-center gap-1 mt-1 ${
                    idx.change >= 0 ? "text-[#28b77a]" : "text-[#e45b61]"
                  }`}
                >
                  {idx.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span>{idx.change >= 0 ? "+" : ""}{idx.changePercent.toFixed(2)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analytical Intelligence KPIs */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#a7adb4] flex items-center gap-2">
              <PieChart className="w-3.5 h-3.5 text-[#e9b957]" />
              Platform Analytical Stats
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            {researchStats.map((stat, i) => (
              <Card key={i} className="bg-[#1c1f22] border-[#34383d]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#a7adb4] font-medium">{stat.label}</span>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div className="text-2xl font-black text-[#f5f5f5]">{stat.value}</div>
                  <p className="text-[11px] text-[#6b7280] mt-1">{stat.note}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Main Grid: Tracked Instruments & Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Featured Stock Research List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
                  <span>Tracked Market Instruments</span>
                  <span className="text-xs text-[#a7adb4] font-normal">(ACTIVE only)</span>
                </h3>
                <p className="text-xs text-[#a7adb4]">Real-time valuations in Rupees (₹) with AI outlooks</p>
              </div>
              <Link href="/markets" className="text-xs text-[#e9b957] hover:underline flex items-center gap-1">
                View all markets <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                      <th className="p-3.5 font-semibold">Instrument</th>
                      <th className="p-3.5 font-semibold">Category</th>
                      <th className="p-3.5 font-semibold text-right">Price (₹)</th>
                      <th className="p-3.5 font-semibold text-right">Day Change</th>
                      <th className="p-3.5 font-semibold text-center">AI Outlook</th>
                      <th className="p-3.5 font-semibold text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#34383d]/60 text-sm">
                    {featuredStocks.map((stock) => (
                      <tr key={stock.symbol} className="hover:bg-[#222529]/60 transition-colors">
                        <td className="p-3.5">
                          <Link href={`/stocks/${stock.symbol}`} className="flex items-center gap-2.5 group">
                            <div className="w-8 h-8 rounded-lg bg-[#292d31] border border-[#34383d] flex items-center justify-center font-bold text-xs text-[#e9b957]">
                              {stock.symbol.slice(0, 3)}
                            </div>
                            <div>
                              <div className="font-bold text-[#f5f5f5] group-hover:text-[#e9b957] transition-colors">
                                {stock.symbol}
                              </div>
                              <div className="text-[11px] text-[#a7adb4] truncate max-w-[140px]">
                                {stock.name}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-[#292d31] text-[11px] text-[#a7adb4] border border-[#34383d]">
                            {stock.category}
                          </span>
                        </td>
                        <td className="p-3.5 text-right font-extrabold text-[#f5f5f5]">
                          ₹{stock.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-3.5 text-right">
                          <span
                            className={`font-bold text-xs flex items-center justify-end gap-1 ${
                              stock.change >= 0 ? "text-[#28b77a]" : "text-[#e45b61]"
                            }`}
                          >
                            {stock.change >= 0 ? "+" : ""}{stock.percent.toFixed(2)}%
                          </span>
                        </td>
                        <td className="p-3.5 text-center">
                          <Badge
                            variant={
                              stock.outlook === "BULLISH"
                                ? "bullish"
                                : stock.outlook === "BEARISH"
                                ? "bearish"
                                : "neutral"
                            }
                            className="text-[10px]"
                          >
                            {stock.outlook} ({stock.confidence}%)
                          </Badge>
                        </td>
                        <td className="p-3.5 text-center">
                          <Link href={`/stocks/${stock.symbol}`}>
                            <Button size="sm" variant="outline" className="text-xs h-7 px-2.5 gap-1 hover:border-[#e9b957]">
                              Analyze <ArrowUpRight className="w-3 h-3" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Col: Categories Explorer */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
                  <FolderTree className="w-4 h-4 text-[#e9b957]" />
                  <span>Market Categories</span>
                </h3>
                <p className="text-xs text-[#a7adb4]">Curated industry sectors</p>
              </div>
              <Link href="/categories" className="text-xs text-[#e9b957] hover:underline flex items-center gap-1">
                All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="block p-3.5 rounded-xl bg-[#1c1f22] border border-[#34383d] hover:border-[#e9b957]/50 hover:bg-[#222529] transition-all group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-sm text-[#f5f5f5] group-hover:text-[#e9b957] transition-colors">
                      {cat.name}
                    </span>
                    <Badge
                      variant={cat.outlook === "BULLISH" ? "bullish" : cat.outlook === "BEARISH" ? "bearish" : "neutral"}
                      className="text-[9px]"
                    >
                      {cat.outlook}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#a7adb4]">
                    <span>{cat.count} Instruments Tracked</span>
                    <span className={cat.change.startsWith("+") ? "text-[#28b77a] font-semibold" : "text-[#e45b61] font-semibold"}>
                      {cat.change}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
