"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Server,
  Layers,
  FolderTree,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowUpRight,
  Database,
  Lock,
  Cpu,
  UsersRound,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminOverviewPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const stats = [
    { title: "Total Registered Users", value: "1,248", sub: "128 Active Today", icon: Activity, color: "text-[#e9b957]" },
    { title: "Total Imported Instruments", value: "184", sub: "Across 4 Exchanges", icon: Layers, color: "text-[#28b77a]" },
    { title: "Active Instruments", value: "142", sub: "Discoverable by Users", icon: CheckCircle2, color: "text-[#28b77a]" },
    { title: "Blocked / Pending", value: "42", sub: "18 Pending, 24 Blocked", icon: AlertTriangle, color: "text-[#e45b61]" },
    { title: "Configured Categories", value: "12", sub: "Dynamic Database Records", icon: FolderTree, color: "text-amber-400" },
    { title: "Active API Providers", value: "3", sub: "Finnhub, TwelveData, Groww", icon: Server, color: "text-[#3b82f6]" },
  ];

  const providerHealth = [
    { name: "Finnhub Provider Adapter", slug: "finnhub", status: "HEALTHY", latency: "142ms", errorRate: "0.02%", lastSync: "1 min ago", capabilities: "Quotes, OHLC, Profile, News" },
    { name: "Groww Read-Only Market Feed", slug: "groww", status: "HEALTHY", latency: "198ms", errorRate: "0.08%", lastSync: "2 mins ago", capabilities: "NSE/BSE Quotes, LTP, Historical" },
    { name: "Twelve Data Adapter", slug: "twelve_data", status: "HEALTHY", latency: "210ms", errorRate: "0.00%", lastSync: "5 mins ago", capabilities: "Commodity Spot, Forex, Crypto" },
    { name: "Alpha Vantage", slug: "alpha_vantage", status: "INACTIVE", latency: "-", errorRate: "-", lastSync: "Not Configured", capabilities: "Template Ready" },
  ];

  return (
    <div className="space-y-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#34383d]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e9b957]/15 border border-[#e9b957]/30 flex items-center justify-center text-[#e9b957]">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-[#f5f5f5] tracking-tight">System Administration</h1>
                <Badge variant="outline" className="text-xs border-[#e9b957] text-[#e9b957] font-bold">
                  SUPER_ADMIN
                </Badge>
              </div>
              <p className="text-xs text-[#a7adb4]">
                Manage market-data providers, instrument catalog imports, categories, and analytical service health.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/admin/providers">
              <Button size="sm" variant="outline" className="text-xs gap-1.5 hover:border-[#e9b957]">
                <Server className="w-3.5 h-3.5 text-[#e9b957]" /> Manage Providers
              </Button>
            </Link>
            <Link href="/admin/instruments">
              <Button size="sm" variant="outline" className="text-xs gap-1.5 hover:border-[#e9b957]">
                <Layers className="w-3.5 h-3.5 text-[#e9b957]" /> Import Instruments
              </Button>
            </Link>
            <Link href="/admin/categories">
              <Button size="sm" className="text-xs gap-1.5 bg-[#e9b957] text-[#151719] font-bold">
                <FolderTree className="w-3.5 h-3.5" /> Manage Categories
              </Button>
            </Link>
            <Link href="/admin/community">
              <Button size="sm" variant="outline" className="text-xs gap-1.5 hover:border-[#e9b957]">
                <UsersRound className="w-3.5 h-3.5 text-[#e9b957]" /> Community Moderation
              </Button>
            </Link>
          </div>
        </div>

        {/* Operational Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {stats.map((s, i) => (
            <Card key={i} className="bg-[#1c1f22] border-[#34383d]">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-[#a7adb4] font-medium leading-tight">{s.title}</span>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <div className="text-2xl font-black text-[#f5f5f5]">{s.value}</div>
                <div className="text-[10px] text-[#6b7280] mt-1">{s.sub}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Market Data Providers Control Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#e9b957]" />
                <span>Market Data API Provider Adapters</span>
              </h3>
              <p className="text-xs text-[#a7adb4]">
                Encrypted provider connections, read-only data capabilities, and health status.
              </p>
            </div>
            <Link href="/admin/providers" className="text-xs text-[#e9b957] hover:underline flex items-center gap-1">
              Configure all providers <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                    <th className="p-3.5 font-semibold">Provider Adapter</th>
                    <th className="p-3.5 font-semibold">Status</th>
                    <th className="p-3.5 font-semibold">Latency</th>
                    <th className="p-3.5 font-semibold">Error Rate</th>
                    <th className="p-3.5 font-semibold">Capabilities</th>
                    <th className="p-3.5 font-semibold">Last Sync</th>
                    <th className="p-3.5 font-semibold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#34383d]/60 text-sm">
                  {providerHealth.map((p) => (
                    <tr key={p.slug} className="hover:bg-[#222529]/60 transition-colors">
                      <td className="p-3.5 font-bold text-[#f5f5f5] flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5 text-[#e9b957]" />
                        <span>{p.name}</span>
                      </td>
                      <td className="p-3.5">
                        <Badge
                          variant={p.status === "HEALTHY" ? "bullish" : "neutral"}
                          className="text-[10px]"
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-[#a7adb4]">{p.latency}</td>
                      <td className="p-3.5 text-[#a7adb4]">{p.errorRate}</td>
                      <td className="p-3.5 text-xs text-[#a7adb4]">{p.capabilities}</td>
                      <td className="p-3.5 text-xs text-[#6b7280]">{p.lastSync}</td>
                      <td className="p-3.5 text-center">
                        <Link href="/admin/providers">
                          <Button size="sm" variant="outline" className="text-xs h-7 px-3 hover:border-[#e9b957]">
                            Configure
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

        {/* Security & Regulatory Scope Note */}
        <div className="p-4 rounded-xl bg-[#222529] border border-[#34383d] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#e9b957] shrink-0 mt-0.5" />
          <div className="text-xs text-[#a7adb4] leading-relaxed">
            <strong className="text-[#f5f5f5] block mb-0.5">Strict Analysis-Only Regulatory Scope:</strong>
            Trading accounts, buy/sell order placement, real or paper money wallets, and broker execution flows are permanently disabled. All provider adapters function in strict read-only market data ingestion mode. API credentials are encrypted with AES-256 and never returned to the frontend.
          </div>
        </div>
      </div>
  );
}
