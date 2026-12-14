"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, TrendingUp, TrendingDown, ArrowUpRight, Filter } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function MarketsPage() {
  const [search, setSearch] = useState("");
  const [selectedAssetType, setSelectedAssetType] = useState<string>("ALL");
  const [selectedExchange, setSelectedExchange] = useState<string>("ALL");

  const instruments = [
    { symbol: "RELIANCE", name: "Reliance Industries Ltd.", exchange: "NSE", type: "EQUITY", price: 2980.50, change: 48.20, percent: 1.64, volume: "18.5M", outlook: "BULLISH" },
    { symbol: "TCS", name: "Tata Consultancy Services", exchange: "NSE", type: "EQUITY", price: 4165.20, change: 32.80, percent: 0.79, volume: "6.4M", outlook: "BULLISH" },
    { symbol: "INFY", name: "Infosys Limited", exchange: "NSE", type: "EQUITY", price: 1885.75, change: 18.50, percent: 0.99, volume: "12.2M", outlook: "BULLISH" },
    { symbol: "HDFCBANK", name: "HDFC Bank Limited", exchange: "NSE", type: "EQUITY", price: 1740.20, change: -8.40, percent: -0.48, volume: "14.8M", outlook: "NEUTRAL" },
    { symbol: "TATAMOTORS", name: "Tata Motors Limited", exchange: "NSE", type: "EQUITY", price: 975.40, change: 14.60, percent: 1.52, volume: "9.1M", outlook: "BULLISH" },
    { symbol: "NVDA", name: "NVIDIA Corp. (INR)", exchange: "NASDAQ", type: "EQUITY", price: 11613.00, change: 352.00, percent: 3.13, volume: "48.2M", outlook: "BULLISH" },
    { symbol: "AAPL", name: "Apple Inc. (INR)", exchange: "NASDAQ", type: "EQUITY", price: 19185.00, change: 151.00, percent: 0.79, volume: "32.1M", outlook: "BULLISH" },
    { symbol: "MSFT", name: "Microsoft Corp (INR)", exchange: "NASDAQ", type: "EQUITY", price: 34920.00, change: 270.00, percent: 0.78, volume: "18.4M", outlook: "BULLISH" },
    { symbol: "BTC", name: "Bitcoin / INR", exchange: "CRYPTO", type: "CRYPTO", price: 8520000.00, change: 245000.00, percent: 2.96, volume: "1.2B", outlook: "BULLISH" },
    { symbol: "ETH", name: "Ethereum / INR", exchange: "CRYPTO", type: "CRYPTO", price: 287500.00, change: 7200.00, percent: 2.57, volume: "840M", outlook: "BULLISH" },
    { symbol: "GOLD", name: "Gold Spot 24K 10g", exchange: "COMMODITY", type: "COMMODITY", price: 76450.00, change: 350.00, percent: 0.46, volume: "6.2M", outlook: "NEUTRAL" },
    { symbol: "SILVER", name: "Silver Spot 1kg", exchange: "COMMODITY", type: "COMMODITY", price: 89400.00, change: -450.00, percent: -0.50, volume: "12.8M", outlook: "NEUTRAL" },
  ];

  const filtered = instruments.filter((item) => {
    const matchSearch =
      item.symbol.toLowerCase().includes(search.toLowerCase()) ||
      item.name.toLowerCase().includes(search.toLowerCase());
    const matchType = selectedAssetType === "ALL" || item.type === selectedAssetType;
    const matchExchange = selectedExchange === "ALL" || item.exchange === selectedExchange;
    return matchSearch && matchType && matchExchange;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-[#f5f5f5]">Market Discovery</h1>
          <p className="text-xs text-[#a7adb4] mt-1">
            Explore actively imported financial instruments across equities, crypto, and commodities in Rupees (₹).
          </p>
        </div>

        {/* Filters Bar */}
        <div className="p-4 rounded-xl bg-[#1c1f22] border border-[#34383d] flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-[#a7adb4] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Filter by symbol or company name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-[#151719] border-[#34383d] text-xs h-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Asset Type Filters */}
            <div className="flex items-center gap-1 bg-[#151719] p-1 rounded-lg border border-[#34383d] text-xs">
              {["ALL", "EQUITY", "CRYPTO", "COMMODITY"].map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedAssetType(t)}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    selectedAssetType === t
                      ? "bg-[#e9b957] text-[#151719]"
                      : "text-[#a7adb4] hover:text-[#f5f5f5]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Exchange Filter */}
            <select
              value={selectedExchange}
              onChange={(e) => setSelectedExchange(e.target.value)}
              className="bg-[#151719] text-[#f5f5f5] text-xs px-3 py-1.5 rounded-lg border border-[#34383d] focus:outline-none focus:border-[#e9b957] cursor-pointer"
            >
              <option value="ALL">All Exchanges</option>
              <option value="NSE">NSE (India)</option>
              <option value="NASDAQ">NASDAQ</option>
              <option value="COMMODITY">Commodity Spot</option>
              <option value="CRYPTO">Crypto Pairs</option>
            </select>
          </div>
        </div>

        {/* Instruments Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Symbol</th>
                  <th className="p-3.5 font-semibold">Instrument Name</th>
                  <th className="p-3.5 font-semibold">Exchange</th>
                  <th className="p-3.5 font-semibold">Type</th>
                  <th className="p-3.5 font-semibold text-right">Price (₹)</th>
                  <th className="p-3.5 font-semibold text-right">Change</th>
                  <th className="p-3.5 font-semibold text-right">Volume</th>
                  <th className="p-3.5 font-semibold text-center">AI Outlook</th>
                  <th className="p-3.5 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {filtered.map((item) => (
                  <tr key={item.symbol} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5 font-bold text-[#e9b957]">{item.symbol}</td>
                    <td className="p-3.5 font-medium text-[#f5f5f5]">{item.name}</td>
                    <td className="p-3.5 text-[#a7adb4]">{item.exchange}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-[#292d31] text-[10px] text-[#a7adb4] border border-[#34383d]">
                        {item.type}
                      </span>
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
                    <td className="p-3.5 text-right text-[#a7adb4]">{item.volume}</td>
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
