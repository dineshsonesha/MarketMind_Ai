"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderTree,
  Server,
  DownloadCloud,
  ArrowLeft,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  Lock,
  Layers,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const adminNavItems = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    description: "System overview & metrics",
  },
  {
    name: "Manage Categories",
    href: "/admin/categories",
    icon: FolderTree,
    description: "Sectors & taxonomy",
  },
  {
    name: "Manage Providers",
    href: "/admin/providers",
    icon: Server,
    description: "API adapters & health",
  },
  {
    name: "Import API / Instruments",
    href: "/admin/instruments",
    icon: DownloadCloud,
    description: "Catalog & approval rules",
  },
  {
    name: "Community Moderation",
    href: "/admin/community",
    icon: UsersRound,
    description: "Reported posts and members",
  },
];

interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleAdminLogout = () => {
    sessionStorage.removeItem("marketmind_admin_auth");
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen bg-[#151719] text-[#f5f5f5]">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={cn(
          "w-64 bg-[#1c1f22] border-r border-[#34383d] flex flex-col h-screen z-40 transition-transform duration-300 ease-in-out",
          "lg:sticky lg:top-0 lg:translate-x-0 lg:shrink-0",
          "fixed top-0 left-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#34383d] shrink-0">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#e9b957] to-[#d4a543] flex items-center justify-center shadow-md">
              <ShieldAlert className="w-4 h-4 text-[#151719]" />
            </div>
            <div>
              <span className="font-bold text-base text-[#f5f5f5] tracking-tight">MarketMind</span>
              <span className="text-xs ml-1 px-1.5 py-0.5 rounded bg-[#e9b957]/15 text-[#e9b957] font-semibold">
                ADMIN
              </span>
            </div>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-md text-[#a7adb4] hover:text-[#f5f5f5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Admin Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-[#6b7280] uppercase flex items-center justify-between">
            <span>Administration Modules</span>
            <Badge variant="outline" className="text-[9px] px-1 py-0 border-[#e9b957]/40 text-[#e9b957]">
              SUPER_ADMIN
            </Badge>
          </div>

          {adminNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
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
                <div className="flex flex-col min-w-0">
                  <span className="truncate">{item.name}</span>
                </div>
              </Link>
            );
          })}

          <div className="pt-6 px-3 pb-2 text-[11px] font-semibold tracking-wider text-[#6b7280] uppercase">
            Exit & Security
          </div>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529] transition-all"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Return to User App</span>
          </Link>

          <button
            onClick={handleAdminLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-[#e45b61] hover:bg-[#e45b61]/10 transition-all text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Lock / Sign Out Admin</span>
          </button>
        </div>

        {/* Regulatory Scope Info */}
        <div className="p-3 border-t border-[#34383d] bg-[#151719]/80 shrink-0">
          <div className="p-2.5 rounded-lg bg-[#222529] border border-[#34383d] text-[11px] text-[#a7adb4] leading-relaxed">
            <div className="font-semibold text-[#f5f5f5] flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#28b77a]" />
              Analysis Engine Admin
            </div>
            Market-data feeds & catalog orchestration. No trading or order execution access.
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Admin Header */}
        <header className="h-16 bg-[#1c1f22]/90 backdrop-blur-md border-b border-[#34383d] px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-[#a7adb4] hover:text-[#f5f5f5]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#a7adb4] hidden sm:inline">System Management:</span>
              <span className="text-sm font-bold text-[#f5f5f5]">
                {adminNavItems.find((n) => n.href === pathname)?.name || "Administration"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#151719] border border-[#34383d] text-xs">
              <span className="w-2 h-2 rounded-full bg-[#28b77a] animate-pulse" />
              <span className="text-[#a7adb4]">3 Providers Active</span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleAdminLogout}
              className="text-xs h-8 border-[#34383d] text-[#e45b61] hover:bg-[#e45b61]/10 gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign Out Admin</span>
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
