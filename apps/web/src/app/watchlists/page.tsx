"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Sparkles,
  BellRing,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function WatchlistsPage() {
  const [activeWatchlist, setActiveWatchlist] = useState("India Growth & Bluechip");

  const watchlists = [
    {
      name: "India Growth & Bluechip",
      count: 4,
      items: [
        { symbol: "RELIANCE", name: "Reliance Industries Ltd", price: 2980.50, change: 48.20, percent: 1.64, outlook: "BULLISH", targetAlert: "₹3,100" },
        { symbol: "TCS", name: "Tata Consultancy Services", price: 4165.20, change: 32.80, percent: 0.79, outlook: "BULLISH", targetAlert: "None" },
        { symbol: "INFY", name: "Infosys Limited", price: 1885.75, change: 18.50, percent: 0.99, outlook: "BULLISH", targetAlert: "₹1,950" },
        { symbol: "HDFCBANK", name: "HDFC Bank Ltd", price: 1740.20, change: -8.40, percent: -0.48, outlook: "NEUTRAL", targetAlert: "₹1,800" },
      ],
    },
    {
      name: "Global AI & Crypto",
      count: 3,
      items: [
        { symbol: "NVDA", name: "NVIDIA Corp (INR)", price: 11613.00, change: 352.00, percent: 3.13, outlook: "BULLISH", targetAlert: "₹12,500" },
        { symbol: "BTC", name: "Bitcoin / INR", price: 8520000.00, change: 245000.00, percent: 2.96, outlook: "BULLISH", targetAlert: "₹90,00,000" },
        { symbol: "GOLD", name: "Gold 24K Spot", price: 76450.00, change: 350.00, percent: 0.46, outlook: "NEUTRAL", targetAlert: "₹78,000" },
      ],
    },
  ];

  const currentList = watchlists.find((w) => w.name === activeWatchlist) || watchlists[0];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#f5f5f5]">Personalized Watchlists</h1>
            <p className="text-xs text-[#a7adb4] mt-1">
              Curate and track research baskets with automated price monitoring in Indian Rupees (₹).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1.5 border-[#34383d] text-[#a7adb4]"
            >
              <Plus className="w-4 h-4" /> New Watchlist
            </Button>
          </div>
        </div>

        {/* Watchlist Tabs */}
        <div className="flex items-center gap-2 border-b border-[#34383d] pb-2 overflow-x-auto">
          {watchlists.map((w) => (
            <button
              key={w.name}
              onClick={() => setActiveWatchlist(w.name)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeWatchlist === w.name
                  ? "bg-[#e9b957] text-[#151719]"
                  : "bg-[#1c1f22] text-[#a7adb4] border border-[#34383d] hover:text-[#f5f5f5]"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{w.name}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-black/20 text-[10px]">
                {w.count}
              </span>
            </button>
          ))}
        </div>

        {/* Watchlist Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Instrument</th>
                  <th className="p-3.5 font-semibold text-right">Price (₹)</th>
                  <th className="p-3.5 font-semibold text-right">Day Change</th>
                  <th className="p-3.5 font-semibold text-center">AI Outlook</th>
                  <th className="p-3.5 font-semibold text-center">Target Alert</th>
                  <th className="p-3.5 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {currentList.items.map((item) => (
                  <tr key={item.symbol} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5">
                      <Link href={`/stocks/${item.symbol}`} className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 rounded-lg bg-[#292d31] border border-[#34383d] flex items-center justify-center font-bold text-xs text-[#e9b957]">
                          {item.symbol.slice(0, 3)}
                        </div>
                        <div>
                          <div className="font-bold text-[#f5f5f5] group-hover:text-[#e9b957] transition-colors">
                            {item.symbol}
                          </div>
                          <div className="text-[11px] text-[#a7adb4]">{item.name}</div>
                        </div>
                      </Link>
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
                      {item.targetAlert !== "None" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-[#e9b957] font-semibold bg-[#e9b957]/10 px-2.5 py-1 rounded-full border border-[#e9b957]/30">
                          <BellRing className="w-3 h-3" />
                          {item.targetAlert}
                        </span>
                      ) : (
                        <span className="text-xs text-[#6b7280]">No Target Set</span>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link href={`/stocks/${item.symbol}`}>
                          <Button size="sm" variant="outline" className="text-xs h-7 px-2.5 gap-1 hover:border-[#e9b957]">
                            Analyze <ArrowUpRight className="w-3 h-3" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-7 px-2 text-[#a7adb4] hover:text-[#e45b61]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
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
