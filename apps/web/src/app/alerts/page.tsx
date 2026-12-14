"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BellRing,
  Plus,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Trash2,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TargetAlertsPage() {
  const [alerts, setAlerts] = useState([
    {
      id: "1",
      symbol: "RELIANCE",
      name: "Reliance Industries Ltd.",
      targetPrice: 2950.00,
      direction: "ABOVE",
      status: "TRIGGERED",
      currentPrice: 2980.50,
      createdAt: "Nov 26, 2026",
      triggeredAt: "Nov 28, 2026 14:15 IST at ₹2,950.40",
      note: "Alert when breaks past ₹2,950 resistance",
    },
    {
      id: "2",
      symbol: "TCS",
      name: "Tata Consultancy Services",
      targetPrice: 4200.00,
      direction: "ABOVE",
      status: "ACTIVE",
      currentPrice: 4165.20,
      createdAt: "Nov 26, 2026",
      note: "All-time high breakout trigger",
    },
    {
      id: "3",
      symbol: "INFY",
      name: "Infosys Limited",
      targetPrice: 1850.00,
      direction: "BELOW",
      status: "ACTIVE",
      currentPrice: 1885.75,
      createdAt: "Nov 25, 2026",
      note: "Support line breach notification",
    },
    {
      id: "4",
      symbol: "BTC",
      name: "Bitcoin / INR",
      targetPrice: 8500000.00,
      direction: "ABOVE",
      status: "TRIGGERED",
      currentPrice: 8520000.00,
      createdAt: "Nov 24, 2026",
      triggeredAt: "Nov 27, 2026 18:40 IST at ₹85,05,200",
      note: "Target crossed",
    },
    {
      id: "5",
      symbol: "NVDA",
      name: "NVIDIA Corporation",
      targetPrice: 12000.00,
      direction: "ABOVE",
      status: "ACTIVE",
      currentPrice: 11613.00,
      createdAt: "Nov 23, 2026",
      note: "AI infrastructure breakout target",
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSymbol, setNewSymbol] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newDirection, setNewDirection] = useState<"ABOVE" | "BELOW">("ABOVE");
  const [simulatedNotice, setSimulatedNotice] = useState<string | null>(null);

  const handleCancelAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol.trim() || !newTarget) return;

    const targetVal = parseFloat(newTarget);
    setAlerts((prev) => [
      {
        id: Date.now().toString(),
        symbol: newSymbol.toUpperCase(),
        name: `${newSymbol.toUpperCase()} Instrument`,
        targetPrice: targetVal,
        direction: newDirection,
        status: "ACTIVE",
        currentPrice: targetVal * 0.96,
        createdAt: "Just now",
        note: `Target alert for ₹${targetVal.toLocaleString("en-IN")}`,
      },
      ...prev,
    ]);

    setNewSymbol("");
    setNewTarget("");
    setIsModalOpen(false);
  };

  const handleSimulateAlert = () => {
    const alertMsg = "🎯 [NOTIFICATION CONFIRMED] RELIANCE crossed target ₹2,950! In-app notification delivered.";
    setSimulatedNotice(alertMsg);
    setTimeout(() => {
      setSimulatedNotice(null);
    }, 4500);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {simulatedNotice && (
          <div className="p-4 rounded-xl bg-[#28b77a]/15 border border-[#28b77a]/40 text-[#28b77a] flex items-center justify-between shadow-lg animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{simulatedNotice}</span>
            </div>
            <span className="text-[10px] text-[#a7adb4]">Delivery Channel: In-App Badge + Web Push</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#f5f5f5]">Target-Only Price Alerts</h1>
            <p className="text-xs text-[#a7adb4] mt-1">
              Strict deterministic target monitoring in Indian Rupees (₹). Alerts fire when market price crosses your exact target.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              onClick={handleSimulateAlert}
              variant="outline"
              size="sm"
              className="text-xs gap-1.5 border-[#e9b957]/50 text-[#e9b957] hover:bg-[#e9b957]/10"
              title="Test notification trigger"
            >
              <PlayCircle className="w-3.5 h-3.5" /> Test Notification
            </Button>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-bold text-xs gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Target Alert
            </Button>
          </div>
        </div>

        {/* Deterministic Rules Notice */}
        <div className="p-4 rounded-xl bg-[#222529] border border-[#34383d] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#28b77a] shrink-0 mt-0.5" />
          <div className="text-xs text-[#a7adb4] leading-relaxed">
            <strong className="text-[#f5f5f5] block mb-0.5">Strict Target-Only Policy:</strong>
            We do NOT send unsolicited market news spam, daily digests, promotional push notifications, or automatic buy/sell signals. Alerts are strictly one-time deterministic triggers that evaluate:
            <code className="text-[#e9b957] mx-1 bg-[#151719] px-1.5 py-0.5 rounded text-[11px]">
              previousPrice &lt; target && currentPrice &gt;= target
            </code>.
          </div>
        </div>

        {/* Alerts Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Instrument</th>
                  <th className="p-3.5 font-semibold">Target Price (₹)</th>
                  <th className="p-3.5 font-semibold">Trigger Rule</th>
                  <th className="p-3.5 font-semibold text-right">Current Price</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold">Created / Trigger Info</th>
                  <th className="p-3.5 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {alerts.map((a) => (
                  <tr key={a.id} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-[#f5f5f5]">{a.symbol}</div>
                      <div className="text-[11px] text-[#a7adb4]">{a.name}</div>
                    </td>
                    <td className="p-3.5 font-black text-base text-[#e9b957]">
                      ₹{a.targetPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-xs text-[#a7adb4]">
                        {a.direction === "ABOVE" ? (
                          <TrendingUp className="w-3.5 h-3.5 text-[#28b77a]" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 text-[#e45b61]" />
                        )}
                        Cross {a.direction}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-extrabold text-[#f5f5f5]">
                      ₹{a.currentPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5">
                      <Badge
                        variant={a.status === "ACTIVE" ? "bullish" : "neutral"}
                        className="text-[10px]"
                      >
                        {a.status}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-xs text-[#a7adb4]">
                      {a.status === "TRIGGERED" ? (
                        <div className="text-[#28b77a] font-semibold">{a.triggeredAt}</div>
                      ) : (
                        <div>Created {a.createdAt}</div>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link href={`/stocks/${a.symbol}`}>
                          <Button size="sm" variant="outline" className="text-xs h-7 px-2.5 hover:border-[#e9b957]">
                            View Chart
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCancelAlert(a.id)}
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

        {/* Modal: Create Target Alert */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#1c1f22] border border-[#34383d] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#34383d] pb-3">
                <h3 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-[#e9b957]" />
                  Configure Target Price Alert
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs text-[#a7adb4] hover:text-[#f5f5f5]"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateAlert} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Instrument Symbol</label>
                  <Input
                    type="text"
                    placeholder="e.g. RELIANCE, TCS, INFY, NVDA, BTC"
                    value={newSymbol}
                    onChange={(e) => setNewSymbol(e.target.value)}
                    className="bg-[#151719] border-[#34383d] text-[#f5f5f5]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Target Price (₹)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 2950.00"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    className="bg-[#151719] border-[#34383d] text-[#f5f5f5]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Crossing Condition</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewDirection("ABOVE")}
                      className={`p-2.5 rounded-lg border text-center font-semibold cursor-pointer ${
                        newDirection === "ABOVE"
                          ? "bg-[#e9b957]/15 border-[#e9b957] text-[#e9b957]"
                          : "bg-[#151719] border-[#34383d] text-[#a7adb4]"
                      }`}
                    >
                      Cross Above ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDirection("BELOW")}
                      className={`p-2.5 rounded-lg border text-center font-semibold cursor-pointer ${
                        newDirection === "BELOW"
                          ? "bg-[#e9b957]/15 border-[#e9b957] text-[#e9b957]"
                          : "bg-[#151719] border-[#34383d] text-[#a7adb4]"
                      }`}
                    >
                      Cross Below ↓
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsModalOpen(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[#e9b957] text-[#151719] font-bold text-xs"
                  >
                    Save Target Alert
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
