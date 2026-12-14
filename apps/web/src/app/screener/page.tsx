"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, ArrowUpRight, TrendingUp, Sparkles, Filter } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function StockScreenerPage() {
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [selectedOutlook, setSelectedOutlook] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const screenerItems = [
    { symbol: "RELIANCE", name: "Reliance Industries", category: "Energy", price: 2980.50, rsi: 62.4, pe: 27.4, volumeSurge: "+34%", outlook: "BULLISH" },
    { symbol: "TCS", name: "Tata Consultancy Services", category: "Technology", price: 4165.20, rsi: 58.2, pe: 31.2, volumeSurge: "+18%", outlook: "BULLISH" },
    { symbol: "INFY", name: "Infosys Limited", category: "Technology", price: 1885.75, rsi: 64.1, pe: 28.6, volumeSurge: "+28%", outlook: "BULLISH" },
    { symbol: "HDFCBANK", name: "HDFC Bank Ltd", category: "Banking", price: 1740.20, rsi: 48.9, pe: 19.8, volumeSurge: "-5%", outlook: "NEUTRAL" },
    { symbol: "TATAMOTORS", name: "Tata Motors Limited", category: "Automobile", price: 975.40, rsi: 66.8, pe: 14.5, volumeSurge: "+42%", outlook: "BULLISH" },
    { symbol: "NVDA", name: "NVIDIA Corp (INR)", category: "Technology", price: 11613.00, rsi: 65.4, pe: 52.4, volumeSurge: "+45%", outlook: "BULLISH" },
    { symbol: "AAPL", name: "Apple Inc. (INR)", category: "Technology", price: 19185.00, rsi: 54.1, pe: 34.2, volumeSurge: "+12%", outlook: "BULLISH" },
    { symbol: "GOLD", name: "Gold Spot 24K 10g", category: "Gold", price: 76450.00, rsi: 52.4, pe: 0, volumeSurge: "+8%", outlook: "NEUTRAL" },
    { symbol: "BTC", name: "Bitcoin / INR", category: "Bitcoin", price: 8520000.00, rsi: 72.8, pe: 0, volumeSurge: "+84%", outlook: "BULLISH" },
  ];

  const filtered = screenerItems.filter((item) => {
    const matchOutlook = selectedOutlook === "ALL" || item.outlook === selectedOutlook;
    const matchCat = selectedCategory === "ALL" || item.category === selectedCategory;
    return matchOutlook && matchCat;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-[#f5f5f5]">AI-Assisted Stock Screener</h1>
          <p className="text-xs text-[#a7adb4] mt-1">
            Filter through technical momentum, valuation multiples, and AI analytical outlook in Rupees (₹).
          </p>
        </div>

        {/* Screener Controls */}
        <div className="p-4 rounded-xl bg-[#1c1f22] border border-[#34383d] grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#a7adb4] mb-2">
              AI Outlook Filter
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {["ALL", "BULLISH", "NEUTRAL", "BEARISH"].map((o) => (
                <button
                  key={o}
                  onClick={() => setSelectedOutlook(o)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedOutlook === o
                      ? "bg-[#e9b957] text-[#151719]"
                      : "bg-[#151719] text-[#a7adb4] border border-[#34383d] hover:text-[#f5f5f5]"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#a7adb4] mb-2">Category Sector</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#151719] text-[#f5f5f5] text-xs p-2 rounded-lg border border-[#34383d] focus:border-[#e9b957] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Technology">Technology</option>
              <option value="Banking">Banking</option>
              <option value="Energy">Energy</option>
              <option value="Automobile">Automobile</option>
              <option value="Gold">Gold</option>
              <option value="Bitcoin">Bitcoin</option>
            </select>
          </div>
        </div>

        {/* Results Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Symbol</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold text-right">Price (₹)</th>
                  <th className="p-3.5 font-semibold text-right">RSI (14)</th>
                  <th className="p-3.5 font-semibold text-right">P/E Ratio</th>
                  <th className="p-3.5 font-semibold text-right">Volume Momentum</th>
                  <th className="p-3.5 font-semibold text-center">AI Outlook</th>
                  <th className="p-3.5 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {filtered.map((item) => (
                  <tr key={item.symbol} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5 font-bold text-[#e9b957]">{item.symbol}</td>
                    <td className="p-3.5 text-[#a7adb4]">{item.category}</td>
                    <td className="p-3.5 text-right font-extrabold text-[#f5f5f5]">
                      ₹{item.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-right font-bold text-[#28b77a]">{item.rsi}</td>
                    <td className="p-3.5 text-right text-[#a7adb4]">{item.pe > 0 ? `${item.pe}x` : "N/A"}</td>
                    <td className="p-3.5 text-right font-bold text-[#e9b957]">{item.volumeSurge}</td>
                    <td className="p-3.5 text-center">
                      <Badge
                        variant={item.outlook === "BULLISH" ? "bullish" : item.outlook === "BEARISH" ? "bearish" : "neutral"}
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
