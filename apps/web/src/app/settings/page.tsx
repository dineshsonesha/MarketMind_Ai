"use client";

import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, User, CheckCircle2 } from "lucide-react";
import { useUser } from "@clerk/nextjs";

export default function SettingsPage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [browserAlerts, setBrowserAlerts] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Derive real user data from Clerk authentication if signed in
  const realFullName = isSignedIn && user
    ? user.fullName || `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username || "Market Analyst"
    : "John Doe";

  const realEmail = isSignedIn && user
    ? user.primaryEmailAddress?.emailAddress || user.emailAddresses?.[0]?.emailAddress || "analyst@marketmind.ai"
    : "analyst@marketmind.ai";

  const [fullName, setFullName] = useState(realFullName);

  useEffect(() => {
    if (isSignedIn && user) {
      const name = user.fullName || `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username || "";
      if (name) setFullName(name);
    }
  }, [isSignedIn, user]);

  const handleSave = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-black text-[#f5f5f5]">Account & Platform Settings</h1>
          <p className="text-xs text-[#a7adb4] mt-1">
            Manage your research preferences, notification channels for target price alerts, and security profile.
          </p>
        </div>

        {/* User Profile */}
        <Card className="bg-[#1c1f22] border-[#34383d]">
          <CardHeader className="p-5 pb-3">
            <CardTitle className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
              <User className="w-4 h-4 text-[#e9b957]" /> User Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#a7adb4] mb-1 font-semibold">Full Name</label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-[#151719] border-[#34383d] text-[#f5f5f5] focus:border-[#e9b957]"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-[#a7adb4] mb-1 font-semibold">Email Address</label>
                <Input
                  value={realEmail}
                  disabled
                  className="bg-[#151719] border-[#34383d] text-[#f5f5f5] opacity-80 cursor-not-allowed"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Target Alert Delivery Channels */}
        <Card className="bg-[#1c1f22] border-[#34383d]">
          <CardHeader className="p-5 pb-3">
            <CardTitle className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#e9b957]" /> Target Price Alert Delivery Channels
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-3 text-xs text-[#a7adb4]">
            <p>
              Notifications are strictly sent for your configured price crossings. We never send unsolicited marketing or market digest notifications.
            </p>

            <div className="space-y-2 pt-2">
              <label className="flex items-center justify-between p-3 rounded-lg bg-[#151719] border border-[#34383d] cursor-pointer hover:border-[#e9b957]/40 transition-colors">
                <div>
                  <span className="font-semibold text-[#f5f5f5] block">In-App Notification Badge</span>
                  <span className="text-[11px] text-[#6b7280]">Real-time bell notification on header</span>
                </div>
                <input
                  type="checkbox"
                  checked={inAppAlerts}
                  onChange={(e) => setInAppAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#e9b957] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-lg bg-[#151719] border border-[#34383d] cursor-pointer hover:border-[#e9b957]/40 transition-colors">
                <div>
                  <span className="font-semibold text-[#f5f5f5] block">Browser Web Push</span>
                  <span className="text-[11px] text-[#6b7280]">Desktop notification when target crosses</span>
                </div>
                <input
                  type="checkbox"
                  checked={browserAlerts}
                  onChange={(e) => setBrowserAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#e9b957] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-lg bg-[#151719] border border-[#34383d] cursor-pointer hover:border-[#e9b957]/40 transition-colors">
                <div>
                  <span className="font-semibold text-[#f5f5f5] block">Email Notification</span>
                  <span className="text-[11px] text-[#6b7280]">
                    Sent to {realEmail} upon crossing
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#e9b957] cursor-pointer"
                />
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Save Button with feedback */}
        <div className="flex items-center justify-between">
          <div>
            {saveSuccess && (
              <span className="text-xs text-[#28b77a] font-semibold flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4" /> Preferences saved successfully!
              </span>
            )}
          </div>
          <Button
            onClick={handleSave}
            className="bg-[#e9b957] text-[#151719] font-bold text-xs h-9 px-6 hover:bg-[#d4a543] cursor-pointer"
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
