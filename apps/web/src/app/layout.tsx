import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarketMind AI - Financial Intelligence Platform",
  description: "AI-powered stock market analysis, predictions, and research platform",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const isClerkConfigured =
    clerkKey &&
    clerkKey.trim() !== "" &&
    clerkKey !== "pk_test_replace_me" &&
    !clerkKey.includes("replace_me");

  const content = (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#151719] text-[#f5f5f5]"
        style={{ backgroundColor: "#151719", color: "#f5f5f5" }}
      >
        {children}
      </body>
    </html>
  );

  if (isClerkConfigured) {
    return <ClerkProvider publishableKey={clerkKey}>{content}</ClerkProvider>;
  }

  return content;
}
