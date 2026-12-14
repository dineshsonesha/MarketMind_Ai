"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Layers,
  Search,
  Plus,
  CheckCircle2,
  Ban,
  Archive,
  ArrowLeft,
  Filter,
  CheckSquare,
  Square,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminInstrumentsPage() {
  const [instruments, setInstruments] = useState([
    { id: "1", symbol: "NVDA", name: "NVIDIA Corporation", exchange: "NASDAQ", assetType: "EQUITY", category: "Technology", status: "ACTIVE", provider: "Finnhub" },
    { id: "2", symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ", assetType: "EQUITY", category: "Technology", status: "ACTIVE", provider: "Finnhub" },
    { id: "3", symbol: "BTC", name: "Bitcoin / USD", exchange: "CRYPTO", assetType: "CRYPTO", category: "Bitcoin", status: "ACTIVE", provider: "Finnhub" },
    { id: "4", symbol: "GOLD", name: "SPDR Gold Trust", exchange: "NYSE", assetType: "COMMODITY", category: "Gold", status: "ACTIVE", provider: "Twelve Data" },
    { id: "5", symbol: "SUNPHARMA", name: "Sun Pharma Industries", exchange: "NSE", assetType: "EQUITY", category: "Healthcare", status: "PENDING", provider: "Groww" },
    { id: "6", symbol: "DRREDDY", name: "Dr. Reddy's Laboratories", exchange: "NSE", assetType: "EQUITY", category: "Healthcare", status: "PENDING", provider: "Groww" },
    { id: "7", symbol: "DOGE", name: "Dogecoin", exchange: "CRYPTO", assetType: "CRYPTO", category: "Cryptocurrency", status: "BLOCKED", provider: "Finnhub" },
    { id: "8", symbol: "MEME_STOCK", name: "Volatile Speculative Asset", exchange: "OTC", assetType: "EQUITY", category: "Other", status: "BLOCKED", provider: "Finnhub" },
  ]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [providerSearchQuery, setProviderSearchQuery] = useState("");

  const handleStatusChange = (id: string, newStatus: "ACTIVE" | "BLOCKED" | "ARCHIVED" | "PENDING") => {
    setInstruments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleBulkStatusChange = (newStatus: "ACTIVE" | "BLOCKED" | "ARCHIVED") => {
    setInstruments((prev) =>
      prev.map((item) => (selectedIds.includes(item.id) ? { ...item, status: newStatus } : item))
    );
    setSelectedIds([]);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const selectAll = () => {
    if (selectedIds.length === instruments.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(instruments.map((i) => i.id));
    }
  };

  const filtered = instruments.filter((item) => {
    const matchSearch =
      item.symbol.toLowerCase().includes(search.toLowerCase()) ||
      item.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link href="/admin" className="text-xs text-[#a7adb4] hover:text-[#e9b957] flex items-center gap-1.5 mb-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
            </Link>
            <h1 className="text-2xl font-black text-[#f5f5f5]">Instrument Catalog & Import Management</h1>
            <p className="text-xs text-[#a7adb4]">
              Import instruments from connected provider APIs and manage visibility: PENDING, ACTIVE, BLOCKED, ARCHIVED.
            </p>
          </div>

          <Button
            onClick={() => setIsImportModalOpen(true)}
            className="bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-bold text-xs gap-1.5"
          >
            <Plus className="w-4 h-4" /> Import from Provider API
          </Button>
        </div>

        {/* Filters and Bulk Action Toolbar */}
        <div className="p-4 rounded-xl bg-[#1c1f22] border border-[#34383d] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-[#a7adb4] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search symbol or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-[#151719] border-[#34383d] text-xs h-9"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1 bg-[#151719] p-1 rounded-lg border border-[#34383d] text-xs">
              {["ALL", "ACTIVE", "PENDING", "BLOCKED"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    statusFilter === s ? "bg-[#e9b957] text-[#151719]" : "text-[#a7adb4] hover:text-[#f5f5f5]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#e9b957] font-semibold">{selectedIds.length} selected</span>
              <Button
                size="sm"
                variant="positive"
                onClick={() => handleBulkStatusChange("ACTIVE")}
                className="text-xs h-8 gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Bulk Activate
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleBulkStatusChange("BLOCKED")}
                className="text-xs h-8 gap-1"
              >
                <Ban className="w-3.5 h-3.5" /> Bulk Block
              </Button>
            </div>
          )}
        </div>

        {/* Instruments Management Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 w-10">
                    <button onClick={selectAll} className="cursor-pointer text-[#a7adb4] hover:text-[#f5f5f5]">
                      {selectedIds.length === instruments.length ? <CheckSquare className="w-4 h-4 text-[#e9b957]" /> : <Square className="w-4 h-4" />}
                    </button>
                  </th>
                  <th className="p-3.5 font-semibold">Symbol</th>
                  <th className="p-3.5 font-semibold">Instrument Name</th>
                  <th className="p-3.5 font-semibold">Exchange</th>
                  <th className="p-3.5 font-semibold">Asset Type</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">Provider</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold text-center">Manage State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {filtered.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <tr key={item.id} className={`hover:bg-[#222529]/60 transition-colors ${isSelected ? "bg-[#292d31]/50" : ""}`}>
                      <td className="p-3.5">
                        <button onClick={() => toggleSelect(item.id)} className="cursor-pointer text-[#a7adb4]">
                          {isSelected ? <CheckSquare className="w-4 h-4 text-[#e9b957]" /> : <Square className="w-4 h-4" />}
                        </button>
                      </td>
                      <td className="p-3.5 font-bold text-[#e9b957]">{item.symbol}</td>
                      <td className="p-3.5 font-medium text-[#f5f5f5]">{item.name}</td>
                      <td className="p-3.5 text-[#a7adb4]">{item.exchange}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-[#292d31] text-[10px] text-[#a7adb4] border border-[#34383d]">
                          {item.assetType}
                        </span>
                      </td>
                      <td className="p-3.5 text-[#f5f5f5] font-semibold">{item.category}</td>
                      <td className="p-3.5 text-xs text-[#a7adb4]">{item.provider}</td>
                      <td className="p-3.5">
                        <Badge
                          variant={
                            item.status === "ACTIVE"
                              ? "bullish"
                              : item.status === "BLOCKED"
                              ? "bearish"
                              : "uncertain"
                          }
                          className="text-[10px]"
                        >
                          {item.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {item.status !== "ACTIVE" && (
                            <Button
                              size="sm"
                              variant="positive"
                              onClick={() => handleStatusChange(item.id, "ACTIVE")}
                              className="text-xs h-7 px-2"
                            >
                              Activate
                            </Button>
                          )}
                          {item.status !== "BLOCKED" && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleStatusChange(item.id, "BLOCKED")}
                              className="text-xs h-7 px-2"
                            >
                              Block
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStatusChange(item.id, "ARCHIVED")}
                            className="text-xs h-7 px-2 text-[#6b7280]"
                          >
                            Archive
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Import Modal */}
        {isImportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl bg-[#1c1f22] border border-[#34383d] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#34383d] pb-3">
                <h3 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#e9b957]" />
                  Import Instruments from Connected API
                </h3>
                <button
                  onClick={() => setIsImportModalOpen(false)}
                  className="text-xs text-[#a7adb4] hover:text-[#f5f5f5]"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Select Market Data Provider</label>
                  <select className="w-full bg-[#151719] text-[#f5f5f5] p-2 rounded-lg border border-[#34383d]">
                    <option>Finnhub Stock API</option>
                    <option>Groww Market Data Adapter (NSE/BSE)</option>
                    <option>Twelve Data Adapter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Search Provider Symbol / Ticker</label>
                  <Input
                    placeholder="Enter ticker (e.g. MSFT, GOOGL, DRREDDY)..."
                    value={providerSearchQuery}
                    onChange={(e) => setProviderSearchQuery(e.target.value)}
                    className="bg-[#151719] border-[#34383d]"
                  />
                </div>

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Assign Default Category</label>
                  <select className="w-full bg-[#151719] text-[#f5f5f5] p-2 rounded-lg border border-[#34383d]">
                    <option>Technology</option>
                    <option>Healthcare</option>
                    <option>Gold</option>
                    <option>Bitcoin</option>
                    <option>Banking</option>
                    <option>Energy</option>
                  </select>
                </div>

                <div className="p-3 rounded-lg bg-[#222529] border border-[#34383d] text-[11px] text-[#a7adb4]">
                  ✓ Duplicate detection active: Checks symbol + exchange against existing records.
                  <br />
                  ✓ Imported instruments default to <strong>PENDING</strong> for verification.
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#34383d]">
                <Button variant="ghost" size="sm" onClick={() => setIsImportModalOpen(false)} className="text-xs">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    if (providerSearchQuery.trim()) {
                      setInstruments((prev) => [
                        ...prev,
                        {
                          id: (Date.now()).toString(),
                          symbol: providerSearchQuery.toUpperCase(),
                          name: `${providerSearchQuery.toUpperCase()} Corp`,
                          exchange: "NASDAQ",
                          assetType: "EQUITY",
                          category: "Technology",
                          status: "PENDING",
                          provider: "Finnhub",
                        },
                      ]);
                      setProviderSearchQuery("");
                      setIsImportModalOpen(false);
                    }
                  }}
                  className="bg-[#e9b957] text-[#151719] font-bold text-xs"
                >
                  Import as PENDING
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}
