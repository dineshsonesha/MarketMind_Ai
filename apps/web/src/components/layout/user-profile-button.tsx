"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, Settings, BellRing, Bookmark, LogOut } from "lucide-react";
import { UserButton, SignInButton, useUser } from "@clerk/nextjs";

function ClerkProfileButton() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="w-8 h-8 rounded-full bg-[#222529] border border-[#34383d] flex items-center justify-center animate-pulse">
        <User className="w-4 h-4 text-[#a7adb4]" />
      </div>
    );
  }

  if (isSignedIn) {
    return (
      <div className="flex items-center">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "w-8 h-8 rounded-full border border-[#e9b957]/40 ring-1 ring-[#e9b957]/20 hover:border-[#e9b957] transition-all",
              userButtonPopoverCard: "bg-[#1c1f22] border border-[#34383d] text-[#f5f5f5] shadow-2xl",
            },
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <SignInButton mode="modal">
        <button
          className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#292d31] to-[#34383d] border border-[#e9b957]/40 hover:border-[#e9b957] flex items-center justify-center text-[#e9b957] hover:ring-2 hover:ring-[#e9b957]/30 transition-all cursor-pointer shadow-sm"
          title="Sign in with Clerk"
          aria-label="Clerk Profile / Sign In"
        >
          <User className="w-4 h-4" />
        </button>
      </SignInButton>
    </div>
  );
}

function FallbackProfileButton() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#292d31] to-[#34383d] border border-[#e9b957]/40 flex items-center justify-center text-xs font-bold text-[#e9b957] hover:border-[#e9b957] transition-all cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#e9b957]/40"
        title="User Profile & Settings"
      >
        JD
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#1c1f22] border border-[#34383d] shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-4 py-2 border-b border-[#34383d]/60">
            <p className="text-xs font-bold text-[#f5f5f5]">John Doe</p>
            <p className="text-[11px] text-[#a7adb4]">analyst@marketmind.ai</p>
          </div>

          <div className="py-1 text-xs">
            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529] transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-[#e9b957]" />
              <span>Platform Settings</span>
            </Link>
            <Link
              href="/alerts"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529] transition-colors"
            >
              <BellRing className="w-3.5 h-3.5 text-amber-400" />
              <span>Target Alerts</span>
            </Link>
            <Link
              href="/watchlists"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529] transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#28b77a]" />
              <span>My Watchlists</span>
            </Link>
          </div>

          <div className="border-t border-[#34383d]/60 pt-1">
            <button
              onClick={() => {
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-[#e45b61] hover:bg-[#e45b61]/10 transition-colors text-left cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function UserProfileButton() {
  const [mounted, setMounted] = useState(false);

  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const isClerkConfigured =
    clerkKey &&
    clerkKey.trim() !== "" &&
    clerkKey !== "pk_test_replace_me" &&
    !clerkKey.includes("replace_me");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-8 h-8 rounded-full bg-[#222529] border border-[#34383d] flex items-center justify-center animate-pulse">
        <User className="w-4 h-4 text-[#a7adb4]" />
      </div>
    );
  }

  if (isClerkConfigured) {
    return <ClerkProfileButton />;
  }

  return <FallbackProfileButton />;
}
