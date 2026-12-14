"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FolderTree,
  ArrowLeft,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Layers,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function CategoryDetailPage() {
  const params = useParams();
  const slug = ((params?.slug as string) || "technology").toLowerCase();

  const categoryInfo: Record<
    string,
    { name: string; description: string; outlook: string; instruments: any[] }
  > = {
    technology: {
      name: "Technology",
      description: "Enterprise software, cloud platforms, semiconductor computing, and artificial intelligence processors.",
      outlook: "BULLISH",
      instruments: [
        { symbol: "NVDA", name: "NVIDIA Corp", price: 138.25, change: 4.20, percent: 3.13, outlook: "BULLISH" },
        { symbol: "AAPL", name: "Apple Inc.", price: 228.40, change: 1.80, percent: 0.79, outlook: "BULLISH" },
        { symbol: "MSFT", name: "Microsoft Corp", price: 415.80, change: 3.20, percent: 0.78, outlook: "BULLISH" },
        { symbol: "GOOGL", name: "Alphabet Inc.", price: 178.50, change: -1.10, percent: -0.61, outlook: "NEUTRAL" },
      ],
    },
    healthcare: {
      name: "Healthcare",
      description: "Pharmaceutical manufacturers, biotechnology developers, medical devices, and healthcare care systems.",
      outlook: "BULLISH",
      instruments: [
        { symbol: "LLY", name: "Eli Lilly & Co.", price: 785.60, change: -8.40, percent: -1.06, outlook: "NEUTRAL" },
        { symbol: "JNJ", name: "Johnson & Johnson", price: 154.20, change: 0.85, percent: 0.55, outlook: "NEUTRAL" },
        { symbol: "SUNPHARMA", name: "Sun Pharma", price: 1820.00, change: 24.50, percent: 1.36, outlook: "BULLISH" },
      ],
    },
    gold: {
      name: "Gold & Precious Metals",
      description: "Gold commodity trusts, bullion ETFs, and precious metal mining equities.",
      outlook: "NEUTRAL",
      instruments: [
        { symbol: "GOLD", name: "SPDR Gold Trust", price: 248.50, change: 1.15, percent: 0.46, outlook: "NEUTRAL" },
        { symbol: "SLV", name: "iShares Silver Trust", price: 28.40, change: -0.35, percent: -1.22, outlook: "NEUTRAL" },
      ],
    },
    bitcoin: {
      name: "Bitcoin & Digital Assets",
      description: "Cryptocurrency instruments, Bitcoin spot pairs, and blockchain network infrastructure.",
      outlook: "BULLISH",
      instruments: [
        { symbol: "BTC", name: "Bitcoin / USD", price: 94500.00, change: 2840.00, percent: 3.10, outlook: "BULLISH" },
        { symbol: "ETH", name: "Ethereum / USD", price: 3420.50, change: 84.10, percent: 2.52, outlook: "BULLISH" },
      ],
    },
  };

  const current = categoryInfo[slug] || {
    name: `${slug.toUpperCase()} Category`,
    description: "Dynamic research sector populated directly from database category assignments.",
    outlook: "BULLISH",
    instruments: [
      { symbol: "NVDA", name: "NVIDIA Corp", price: 138.25, change: 4.20, percent: 3.13, outlook: "BULLISH" },
      { symbol: "AAPL", name: "Apple Inc.", price: 228.40, change: 1.80, percent: 0.79, outlook: "BULLISH" },
    ],
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link href="/categories" className="text-xs text-[#a7adb4] hover:text-[#e9b957] flex items-center gap-1.5 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Categories
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-[#f5f5f5]">{current.name}</h1>
            <Badge
              variant={current.outlook === "BULLISH" ? "bullish" : "neutral"}
              className="text-xs font-bold"
            >
              Category Outlook: {current.outlook}
            </Badge>
          </div>
          <p className="text-xs text-[#a7adb4] mt-1 max-w-2xl">{current.description}</p>
        </div>

        {/* Category Instruments Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Instrument</th>
                  <th className="p-3.5 font-semibold text-right">Price</th>
                  <th className="p-3.5 font-semibold text-right">Day Change</th>
                  <th className="p-3.5 font-semibold text-center">AI Outlook</th>
                  <th className="p-3.5 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {current.instruments.map((item) => (
                  <tr key={item.symbol} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-[#f5f5f5]">{item.symbol}</div>
                      <div className="text-[11px] text-[#a7adb4]">{item.name}</div>
                    </td>
                    <td className="p-3.5 text-right font-extrabold text-[#f5f5f5]">
                      ₹{item.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-right">
                      <span
                        className={`font-bold text-xs flex items-center justify-end gap-1 ${
                          item.change >= 0 ? "text-[#28b77a]" : "text-[#e45b61]"
                        }`}
                      >
                        {item.change >= 0 ? "+" : ""}{item.percent.toFixed(2)}%
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <Badge
                        variant={item.outlook === "BULLISH" ? "bullish" : "neutral"}
                        className="text-[10px]"
                      >
                        {item.outlook}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-center">
                      <Link href={`/stocks/${item.symbol}`}>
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
    </AppShell>
  );
}