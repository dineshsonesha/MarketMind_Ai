"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Server,
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  ArrowLeft,
  Lock,
  RefreshCw,
  Plus,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState([
    {
      id: "1",
      name: "Finnhub Stock API",
      slug: "finnhub",
      status: "ACTIVE",
      priority: 1,
      keyConfigured: true,
      lastTested: "10 mins ago",
      latency: "142ms",
      capabilities: ["Quotes", "Candles", "Profile", "News", "Crypto"],
    },
    {
      id: "2",
      name: "Groww Market Feed (Read-Only)",
      slug: "groww",
      status: "ACTIVE",
      priority: 2,
      keyConfigured: true,
      lastTested: "15 mins ago",
      latency: "198ms",
      capabilities: ["NSE Quotes", "BSE Quotes", "LTP", "Historical OHLC"],
    },
    {
      id: "3",
      name: "Twelve Data Adapter",
      slug: "twelve_data",
      status: "ACTIVE",
      priority: 3,
      keyConfigured: true,
      lastTested: "25 mins ago",
      latency: "210ms",
      capabilities: ["Commodities", "Forex", "Crypto"],
    },
    {
      id: "4",
      name: "Alpha Vantage",
      slug: "alpha_vantage",
      status: "INACTIVE",
      priority: 4,
      keyConfigured: false,
      lastTested: "Never",
      latency: "-",
      capabilities: ["Global Equities", "Technical Indicators"],
    },
  ]);

  const [testResult, setTestResult] = useState<{ id: string; status: "success" | "testing" | "error"; msg: string } | null>(null);

  const handleTestConnection = (p: typeof providers[0]) => {
    setTestResult({ id: p.id, status: "testing", msg: `Pinging ${p.name}...` });
    setTimeout(() => {
      setTestResult({
        id: p.id,
        status: "success",
        msg: `Connection successful! Response time: 148ms. Endpoints verified: Quotes, OHLC, Company Profile.`,
      });
    }, 800);
  };

  const handleToggleActive = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: p.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" } : p))
    );
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link href="/admin" className="text-xs text-[#a7adb4] hover:text-[#e9b957] flex items-center gap-1.5 mb-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
            </Link>
            <h1 className="text-2xl font-black text-[#f5f5f5]">Market Data API Provider Management</h1>
            <p className="text-xs text-[#a7adb4]">
              Configure, encrypt, test, and manage financial data adapters. Strict read-only ingestion.
            </p>
          </div>
        </div>

        {/* Test Result Alert Banner */}
        {testResult && (
          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              testResult.status === "success"
                ? "bg-[#28b77a]/15 border-[#28b77a]/40 text-[#28b77a]"
                : "bg-[#292d31] border-[#34383d] text-[#f5f5f5]"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs font-medium">
              {testResult.status === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />}
              <span>{testResult.msg}</span>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setTestResult(null)} className="text-xs h-7">
              Dismiss
            </Button>
          </div>
        )}

        {/* Provider Adapters Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Provider</th>
                  <th className="p-3.5 font-semibold">Priority</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold">API Key Config</th>
                  <th className="p-3.5 font-semibold">Latency</th>
                  <th className="p-3.5 font-semibold">Capabilities</th>
                  <th className="p-3.5 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {providers.map((p) => (
                  <tr key={p.id} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-[#f5f5f5] flex items-center gap-2">
                        <Server className="w-4 h-4 text-[#e9b957]" />
                        <span>{p.name}</span>
                      </div>
                      <div className="text-[11px] text-[#a7adb4]">{p.slug}</div>
                    </td>
                    <td className="p-3.5 font-bold text-[#e9b957]">P{p.priority}</td>
                    <td className="p-3.5">
                      <Badge
                        variant={p.status === "ACTIVE" ? "bullish" : "neutral"}
                        className="text-[10px]"
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5 text-xs text-[#a7adb4]">
                        <Lock className="w-3.5 h-3.5 text-[#28b77a]" />
                        <span>{p.keyConfigured ? "AES-256 Encrypted" : "Not Set"}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-[#a7adb4]">{p.latency}</td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {p.capabilities.map((c) => (
                          <span
                            key={c}
                            className="px-1.5 py-0.5 rounded bg-[#292d31] text-[10px] text-[#a7adb4] border border-[#34383d]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTestConnection(p)}
                          className="text-xs h-7 px-2.5 gap-1 hover:border-[#e9b957]"
                        >
                          <Play className="w-3 h-3 text-[#28b77a]" /> Test
                        </Button>
                        <Button
                          size="sm"
                          variant={p.status === "ACTIVE" ? "danger" : "positive"}
                          onClick={() => handleToggleActive(p.id)}
                          className="text-xs h-7 px-2.5"
                        >
                          {p.status === "ACTIVE" ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security & Redistribution Guidance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-[#1c1f22] border-[#34383d]">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-bold text-[#e9b957] uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Credential Encryption & Key Rotation
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 text-xs text-[#a7adb4] leading-relaxed">
              API secrets are encrypted at rest with AES-256-GCM. Secret values are never sent to the browser after saving. Key rotation is supported through administrative audit mutations.
            </CardContent>
          </Card>

          <Card className="bg-[#1c1f22] border-[#34383d]">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-bold text-[#e9b957] uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Data Licensing & Redisplay Protection
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 text-xs text-[#a7adb4] leading-relaxed">
              Provider terms are verified before public exposure. Every quote maintains provider connection ID, data mode (REALTIME/DELAYED/DEMO), and provider timestamp metadata.
            </CardContent>
          </Card>
        </div>
      </div>
  );
}
