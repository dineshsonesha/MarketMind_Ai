"use client";

import Link from "next/link";
import { Newspaper, Sparkles, ArrowUpRight, TrendingUp, Layers } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ResearchPage() {
  const articles = [
    {
      id: "1",
      symbol: "NVDA",
      headline: "Next-Generation Blackwell Architecture Ramps to Full Capacity",
      summary: "AI data center demand remains accelerated across hyperscalers. High gross margins expected to sustain through next fiscal quarters.",
      source: "Financial Intelligence Feed",
      publishedAt: "2 hours ago",
      sentiment: "POSITIVE",
      category: "Semiconductors",
    },
    {
      id: "2",
      symbol: "BTC",
      headline: "Bitcoin Network Hashrate Crosses Historic Benchmark Ahead of Halving Cycle Phase",
      summary: "Institutional spot ETF inflows continue steady accumulation with over ₹11,600 Cr net quarterly absorption.",
      source: "Digital Asset Research",
      publishedAt: "4 hours ago",
      sentiment: "POSITIVE",
      category: "Digital Assets",
    },
    {
      id: "3",
      symbol: "AAPL",
      headline: "Apple Intelligence Hardware Integration Drives Replacement Supercycle",
      summary: "Early channel checks suggest higher than anticipated demand for M4 and A18 processor configurations across enterprise fleets.",
      source: "Tech Insights",
      publishedAt: "6 hours ago",
      sentiment: "POSITIVE",
      category: "Hardware",
    },
    {
      id: "4",
      symbol: "GOLD",
      headline: "Central Bank Gold Reserves Reach 50-Year High Amid Diversification",
      summary: "Sovereign reserve managers indicate planned sustained allocations to physical gold as foreign exchange hedge.",
      source: "Macro Commodities",
      publishedAt: "1 day ago",
      sentiment: "NEUTRAL",
      category: "Precious Metals",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-[#f5f5f5]">Financial News & Research Intelligence</h1>
          <p className="text-xs text-[#a7adb4] mt-1">
            Curated market news, earnings analysis, and AI narrative summaries. Strictly available inside the research feed without unsolicited push notifications.
          </p>
        </div>

        <div className="space-y-4">
          {articles.map((a) => (
            <Card key={a.id} className="bg-[#1c1f22] border-[#34383d] hover:border-[#e9b957]/50 transition-all">
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#e9b957]">{a.symbol}</span>
                    <span className="text-[#6b7280]">•</span>
                    <span className="text-[11px] text-[#a7adb4]">{a.category}</span>
                    <span className="text-[#6b7280]">•</span>
                    <span className="text-[11px] text-[#6b7280]">{a.publishedAt}</span>
                    <Badge
                      variant={a.sentiment === "POSITIVE" ? "bullish" : "neutral"}
                      className="text-[9px]"
                    >
                      AI: {a.sentiment}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-[#f5f5f5] hover:text-[#e9b957] transition-colors cursor-pointer">
                    {a.headline}
                  </h3>
                  <p className="text-xs text-[#a7adb4] leading-relaxed max-w-3xl">
                    {a.summary}
                  </p>
                  <div className="text-[11px] text-[#6b7280]">Source: {a.source}</div>
                </div>

                <Link href={`/stocks/${a.symbol}`}>
                  <button className="px-3 py-1.5 rounded-lg border border-[#34383d] hover:border-[#e9b957] text-xs font-semibold text-[#f5f5f5] hover:text-[#e9b957] flex items-center gap-1 shrink-0 cursor-pointer">
                    Analyze {a.symbol} <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
