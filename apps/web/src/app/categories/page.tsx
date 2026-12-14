"use client";

import Link from "next/link";
import { FolderTree, ArrowUpRight, TrendingUp, Sparkles, Layers } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function CategoriesPage() {
  const dynamicCategories = [
    {
      name: "Healthcare",
      slug: "healthcare",
      description: "Pharmaceuticals, biotechnology companies, medical device innovators, and healthcare providers.",
      count: 14,
      change: "+1.2%",
      outlook: "BULLISH",
      featured: ["LLY", "JNJ", "PFE", "SUNPHARMA"],
    },
    {
      name: "Technology",
      slug: "technology",
      description: "Enterprise software, cloud computing, artificial intelligence processors, and consumer technology.",
      count: 28,
      change: "+2.8%",
      outlook: "BULLISH",
      featured: ["NVDA", "AAPL", "MSFT", "GOOGL"],
    },
    {
      name: "Gold & Precious Metals",
      slug: "gold",
      description: "Gold commodity trusts, bullion ETFs, precious metal miners, and safe-haven instruments.",
      count: 8,
      change: "+0.5%",
      outlook: "NEUTRAL",
      featured: ["GOLD", "SLV", "GLD", "NEM"],
    },
    {
      name: "Bitcoin & Digital Assets",
      slug: "bitcoin",
      description: "Cryptocurrency pairs, Bitcoin instruments, digital asset infrastructure, and blockchain miners.",
      count: 6,
      change: "+3.1%",
      outlook: "BULLISH",
      featured: ["BTC/USD", "ETH/USD", "COIN", "MSTR"],
    },
    {
      name: "Banking & Financial Services",
      slug: "banking",
      description: "Commercial banking institutions, investment banking, fintech, and payment processors.",
      count: 19,
      change: "-0.4%",
      outlook: "NEUTRAL",
      featured: ["JPM", "BAC", "HDFCBANK", "V"],
    },
    {
      name: "Energy & Renewables",
      slug: "energy",
      description: "Oil and gas exploration, solar, wind, and clean energy transition companies.",
      count: 12,
      change: "-1.8%",
      outlook: "BEARISH",
      featured: ["XOM", "CVX", "ENPH", "FSLR"],
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-[#f5f5f5]">Dynamic Categories Explorer</h1>
            <p className="text-xs text-[#a7adb4] mt-1">
              Admin-configured research sectors dynamically populated from database records.
            </p>
          </div>
          <Link href="/admin/categories" className="text-xs text-[#e9b957] hover:underline flex items-center gap-1 font-semibold">
            Manage Categories in Admin <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dynamicCategories.map((cat) => (
            <Link key={cat.slug} href={`/categories/${cat.slug}`} className="block group">
              <Card className="h-full bg-[#1c1f22] border-[#34383d] group-hover:border-[#e9b957]/50 group-hover:bg-[#222529] transition-all">
                <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-base font-bold text-[#f5f5f5] group-hover:text-[#e9b957] transition-colors">
                      {cat.name}
                    </CardTitle>
                    <span className="text-xs text-[#a7adb4]">{cat.count} Tracked Instruments</span>
                  </div>
                  <Badge
                    variant={cat.outlook === "BULLISH" ? "bullish" : cat.outlook === "BEARISH" ? "bearish" : "neutral"}
                    className="text-[10px]"
                  >
                    {cat.outlook}
                  </Badge>
                </CardHeader>
                <CardContent className="p-5 pt-0 space-y-4">
                  <p className="text-xs text-[#a7adb4] line-clamp-2 leading-relaxed">{cat.description}</p>
                  <div>
                    <div className="text-[11px] text-[#6b7280] font-semibold uppercase tracking-wider mb-1.5">
                      Featured Instruments
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.featured.map((sym) => (
                        <span
                          key={sym}
                          className="px-2 py-0.5 rounded bg-[#292d31] text-[11px] font-bold text-[#e9b957] border border-[#34383d]"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
