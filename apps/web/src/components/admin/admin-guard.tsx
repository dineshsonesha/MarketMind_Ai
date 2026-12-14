"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldAlert, Lock, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Check session storage for admin authentication
    const authStatus = sessionStorage.getItem("marketmind_admin_auth");
    if (authStatus === "authenticated") {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === "admin" && password.trim() === "admin") {
      sessionStorage.setItem("marketmind_admin_auth", "authenticated");
      setIsAuthenticated(true);
      setError("");
    } else {
      setError("Invalid credentials. Please enter admin / admin.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("marketmind_admin_auth");
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#151719] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#e9b957] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#151719] text-[#f5f5f5] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#e9b957]/15 border border-[#e9b957]/40 flex items-center justify-center text-[#e9b957] mx-auto shadow-lg shadow-[#e9b957]/10">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-[#f5f5f5] tracking-tight">Admin Authentication</h1>
            <p className="text-xs text-[#a7adb4]">
              Restricted management portal. Enter credentials to proceed.
            </p>
          </div>

          <Card className="bg-[#1c1f22] border-[#34383d] shadow-2xl">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="text-sm font-bold text-[#f5f5f5] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#e9b957]" /> Master Security Gate
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-2">
              <form onSubmit={handleLogin} className="space-y-4 text-xs">
                {error && (
                  <div className="p-3 rounded-lg bg-[#e45b61]/15 border border-[#e45b61]/40 text-[#e45b61] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Username</label>
                  <Input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="bg-[#151719] border-[#34383d] text-[#f5f5f5] focus:border-[#e9b957]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Password</label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-[#151719] border-[#34383d] text-[#f5f5f5] focus:border-[#e9b957]"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-[#e9b957] text-[#151719] font-bold text-xs h-10 hover:bg-[#d4a543] cursor-pointer mt-2"
                >
                  Unlock Admin Console
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="text-center">
            <Link
              href="/dashboard"
              className="text-xs text-[#a7adb4] hover:text-[#e9b957] transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
