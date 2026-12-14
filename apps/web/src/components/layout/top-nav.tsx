"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Bell, Menu, CheckCircle2, AlertTriangle, TrendingUp, ChevronRight, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserProfileButton } from "./user-profile-button";

interface TopNavProps {
  onMenuClick?: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "success" | "warning" | "info";
  read: boolean;
}

export function TopNav({ onMenuClick }: TopNavProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "1",
      title: "🎯 RELIANCE Target Crossed",
      message: "Target price ₹2,950 crossed upwards. Current: ₹2,980.50 (+2.4%)",
      time: "5m ago",
      type: "success",
      read: false,
    },
    {
      id: "2",
      title: "🚀 BTC / INR Milestone Alert",
      message: "Breached milestone resistance at ₹85,00,000",
      time: "1h ago",
      type: "success",
      read: false,
    },
    {
      id: "3",
      title: "⚠️ TSLA Support Notice",
      message: "Dropped below target support level ₹28,500",
      time: "Yesterday",
      type: "warning",
      read: true,
    },
  ]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsAlertsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/stocks/${encodeURIComponent(searchQuery.trim().toUpperCase())}`);
    }
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <header className="h-16 bg-[#1c1f22]/90 backdrop-blur-md border-b border-[#34383d] px-4 flex items-center gap-3 sticky top-0 z-20">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529] transition-colors shrink-0"
        aria-label="Toggle menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative flex-1 max-w-xl">
        <Search className="w-4 h-4 text-[#a7adb4] absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          type="text"
          placeholder="Search ticker, company, crypto… (e.g. RELIANCE, TCS, INFY, NVDA, BTC)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 pr-4 bg-[#151719] border-[#34383d] text-sm focus:border-[#e9b957] w-full"
        />
      </form>

      {/* Right side — Interactive Bell Notification + Profile only */}
      <div className="flex items-center gap-2 ml-auto shrink-0">
        {/* Alert Bell Popover */}
        <div className="relative" ref={dropdownRef}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsAlertsOpen(!isAlertsOpen)}
            className="relative text-[#a7adb4] hover:text-[#f5f5f5] cursor-pointer"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#e9b957] ring-2 ring-[#1c1f22] animate-pulse" />
            )}
          </Button>

          {isAlertsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#1c1f22] border border-[#34383d] shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
              <div className="p-3.5 border-b border-[#34383d] flex items-center justify-between bg-[#222529]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#f5f5f5]">Target Price Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#e9b957]/15 text-[10px] font-bold text-[#e9b957]">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[11px] text-[#e9b957] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#34383d]/60">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 text-xs transition-colors hover:bg-[#222529] ${
                      !n.read ? "bg-[#292d31]/40" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="font-bold text-[#f5f5f5]">{n.title}</span>
                      <span className="text-[10px] text-[#6b7280] whitespace-nowrap">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-[#a7adb4] leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>

              <div className="p-2.5 border-t border-[#34383d] bg-[#151719]/80 text-center">
                <Link
                  href="/alerts"
                  onClick={() => setIsAlertsOpen(false)}
                  className="text-xs text-[#e9b957] hover:underline font-semibold inline-flex items-center gap-1"
                >
                  Configure & View All Target Alerts <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Clerk / fallback profile */}
        <UserProfileButton />
      </div>
    </header>
  );
}
