"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  FolderTree,
  BarChart3,
  BookmarkCheck,
  UsersRound,
  Newspaper,
  SlidersHorizontal,
  BellRing,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Markets", href: "/markets", icon: TrendingUp },
  { name: "Categories", href: "/categories", icon: FolderTree },
  { name: "Stock Analysis", href: "/stocks/RELIANCE", icon: BarChart3 },
  { name: "Watchlist", href: "/watchlists", icon: BookmarkCheck },
  { name: "Community", href: "/community", icon: UsersRound },
  { name: "Research & News", href: "/research", icon: Newspaper },
  { name: "Stock Screener", href: "/screener", icon: SlidersHorizontal },
  { name: "Target Alerts", href: "/alerts", icon: BellRing },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "w-64 bg-[#1c1f22] border-r border-[#34383d] flex flex-col h-screen z-40 transition-transform duration-300 ease-in-out",
          // Desktop: always sticky, always visible
          "lg:sticky lg:top-0 lg:translate-x-0 lg:shrink-0",
          // Mobile: fixed drawer from left
          "fixed top-0 left-0",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#34383d] shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#e9b957] to-[#d4a543] flex items-center justify-center shadow-md">
              <Sparkles className="w-4 h-4 text-[#151719]" />
            </div>
            <div>
              <span className="font-bold text-base text-[#f5f5f5] tracking-tight">MarketMind</span>
              <span className="text-xs ml-1 px-1.5 py-0.5 rounded bg-[#e9b957]/15 text-[#e9b957] font-semibold">AI</span>
            </div>
          </Link>

          {/* Close button — mobile only */}
          <button
            onClick={onClose}
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-md text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529] transition-colors"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-[#6b7280] uppercase">
            Financial Intelligence
          </div>
          {navigationItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group",
                  isActive
                    ? "bg-[#292d31] text-[#e9b957] font-semibold border-l-2 border-[#e9b957]"
                    : "text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529]"
                )}
              >
                <item.icon
                  className={cn(
                    "w-4 h-4 shrink-0 transition-colors",
                    isActive ? "text-[#e9b957]" : "text-[#a7adb4] group-hover:text-[#f5f5f5]"
                  )}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Scope Disclaimer Banner */}
        <div className="p-3 border-t border-[#34383d] bg-[#151719]/60 shrink-0">
          <div className="p-2.5 rounded-lg bg-[#222529] border border-[#34383d] text-[11px] text-[#a7adb4] leading-relaxed">
            <div className="font-semibold text-[#f5f5f5] flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#28b77a]" />
              Analysis-Only Platform
            </div>
            Real-time analytics and predictive insights. No order execution or trading accounts.
          </div>
        </div>
      </aside>
    </>
  );
}
