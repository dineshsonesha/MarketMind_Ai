import Link from "next/link";
import {
  TrendingUp,
  Sparkles,
  BarChart3,
  BotMessageSquare,
  ShieldCheck,
  FolderTree,
  BellRing,
  ArrowRight,
  Layers,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#151719] text-[#f5f5f5]">
      {/* Top Navigation */}
      <header className="h-20 border-b border-[#34383d] px-6 lg:px-12 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e9b957] to-[#d4a543] flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-[#151719]" />
          </div>
          <span className="font-extrabold text-xl text-[#f5f5f5] tracking-tight">MarketMind</span>
          <span className="text-xs px-2 py-0.5 rounded bg-[#e9b957]/15 text-[#e9b957] font-bold">AI</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#a7adb4]">
          <Link href="/dashboard" className="hover:text-[#f5f5f5] transition-colors">Dashboard</Link>
          <Link href="/markets" className="hover:text-[#f5f5f5] transition-colors">Markets</Link>
          <Link href="/categories" className="hover:text-[#f5f5f5] transition-colors">Categories</Link>
          <Link href="/stocks/NVDA" className="hover:text-[#f5f5f5] transition-colors">Stock Analysis</Link>
          <Link href="/admin" className="hover:text-[#e9b957] transition-colors">Admin Console</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button className="bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-bold text-xs h-9 px-5 shadow-md">
              Launch Platform
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 lg:px-12 py-20 lg:py-28 max-w-7xl mx-auto text-center space-y-6">
        <Badge variant="outline" className="border-[#e9b957]/40 text-[#e9b957] px-3.5 py-1 text-xs gap-1.5 font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Next-Generation Financial Intelligence
        </Badge>

        <h1 className="text-4xl md:text-6xl font-black text-[#f5f5f5] tracking-tight max-w-4xl mx-auto leading-tight">
          AI Stock Market Analysis, Prediction & Research Platform
        </h1>

        <p className="text-base md:text-lg text-[#a7adb4] max-w-2xl mx-auto leading-relaxed">
          Inspired by Simply Wall St's clear financial architecture and professional TradingView interactive charts. AI market outlooks, stock-specific assistants, and deterministic price monitoring.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link href="/dashboard">
            <Button size="lg" className="bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-extrabold text-sm h-12 px-8 gap-2 shadow-xl">
              Enter Research Workspace <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/stocks/NVDA">
            <Button size="lg" variant="outline" className="border-[#34383d] hover:border-[#e9b957] text-sm h-12 px-8">
              Explore Live Chart Demo
            </Button>
          </Link>
        </div>

        {/* Regulatory Scope Pill */}
        <div className="pt-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1c1f22] border border-[#34383d] text-xs text-[#a7adb4]">
            <ShieldCheck className="w-4 h-4 text-[#28b77a]" />
            <span>Strict Analysis-Only Scope • No Broker Accounts or Execution • Pure Financial Intelligence</span>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="px-6 lg:px-12 py-16 bg-[#1c1f22]/50 border-t border-b border-[#34383d]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-[#1c1f22] border border-[#34383d] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#e9b957]/15 flex items-center justify-center text-[#e9b957]">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#f5f5f5]">Interactive TradingView Charts</h3>
            <p className="text-xs text-[#a7adb4] leading-relaxed">
              Professional Lightweight Charts v5 with multi-timeframe candles, SMA/EMA/MACD indicators, and analytical projection scenario bands.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#1c1f22] border border-[#34383d] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#28b77a]/15 flex items-center justify-center text-[#28b77a]">
              <BotMessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#f5f5f5]">Stock-Specific AI Chatbots</h3>
            <p className="text-xs text-[#a7adb4] leading-relaxed">
              Every instrument features its own context-aware AI analyst. Explains technical indicators, trend momentum, and assists in target-alert configuration.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#1c1f22] border border-[#34383d] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400">
              <BellRing className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#f5f5f5]">Target-Only Alerts</h3>
            <p className="text-xs text-[#a7adb4] leading-relaxed">
              Strict deterministic triggers for configured price crossing conditions. No promotional push notifications or unsolicited market digests.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-12 py-10 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6b7280]">
        <div>MarketMind AI © 2026. Financial Intelligence & Stock Market Prediction Platform.</div>
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="hover:text-[#a7adb4]">Dashboard</Link>
          <Link href="/admin" className="hover:text-[#a7adb4]">Admin</Link>
          <Link href="/settings" className="hover:text-[#a7adb4]">Settings</Link>
        </div>
      </footer>
    </div>
  );
}
