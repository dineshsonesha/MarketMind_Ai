"use client";

import { useState } from "react";
import {
  BotMessageSquare,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface AIAssistantPanelProps {
  symbol: string;
  currentPrice: number;
  companyName: string;
  outlook: string;
  onTargetAlertCreated?: (target: number, direction: "ABOVE" | "BELOW") => void;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  alertDraft?: {
    symbol: string;
    targetPrice: number;
    direction: "ABOVE" | "BELOW";
  };
}

export function AIAssistantPanel({
  symbol,
  currentPrice,
  companyName,
  outlook,
  onTargetAlertCreated,
}: AIAssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: `Hello! I am your dedicated AI Market Research Analyst for ${symbol} (${companyName}). The current analyzed market price is ₹${currentPrice.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
      })}. Our current explainable AI outlook is ${outlook}.\n\nAsk me about technical indicators, RSI/MACD readings, key support/resistance levels, or say "Alert me when ${symbol} reaches ₹${(currentPrice * 1.05).toFixed(0)}" to configure a target price alert.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [confirmedAlerts, setConfirmedAlerts] = useState<Record<string, boolean>>({});

  const samplePrompts = [
    `Explain today's chart and RSI for ${symbol}`,
    `What are the support and resistance zones?`,
    `Why is the AI outlook ${outlook}?`,
    `Alert me if price crosses above ₹${(currentPrice * 1.05).toFixed(0)}`,
  ];

  const handleSend = (textToSend?: string) => {
    const prompt = textToSend || input;
    if (!prompt.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: prompt,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      let reply = "";
      let alertDraft: Message["alertDraft"] = undefined;

      const lower = prompt.toLowerCase();

      if (lower.includes("alert") || lower.includes("target") || lower.includes("reach")) {
        const match = prompt.match(/(?:₹|\$)?(\d+(\.\d+)?)/);
        const targetPrice = match ? parseFloat(match[1]) : currentPrice * 1.05;
        const direction: "ABOVE" | "BELOW" = targetPrice >= currentPrice ? "ABOVE" : "BELOW";

        alertDraft = { symbol, targetPrice, direction };
        reply = `I have prepared a Target Price Alert for ${symbol}. Please review and confirm the details below. Once confirmed, you will receive an in-app trigger notification only when the market price actually crosses this target.`;
      } else if (lower.includes("rsi") || lower.includes("indicator")) {
        reply = `${symbol} currently has a 14-day RSI of 62.4, indicating healthy positive momentum without entering overbought territory (above 70). The MACD histogram remains positive (+1.85) with the signal line trending upward.`;
      } else if (lower.includes("support") || lower.includes("resistance")) {
        reply = `Based on volume profile and historical pivot points for ${symbol}:\n- Primary Support: ₹${(currentPrice * 0.94).toFixed(2)}\n- Secondary Support: ₹${(currentPrice * 0.89).toFixed(2)}\n- Major Resistance: ₹${(currentPrice * 1.08).toFixed(2)}\n- Upside Target Zone: ₹${(currentPrice * 1.15).toFixed(2)}`;
      } else if (lower.includes("why") || lower.includes("outlook")) {
        reply = `The ${outlook} outlook is derived from an ensemble of time-series momentum indicators, recent revenue expansion (+42% YoY), and elevated institutional volume accumulation. Key risk factors to monitor: broader sector volatility and semiconductor supply chain constraints.`;
      } else {
        reply = `Analysis for ${symbol}: The asset exhibits a sustained upward channel over the 90-day horizon. Daily volume is 14% higher than the 30-day moving average. Remember: this is analytical market research and not financial or transaction execution advice.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: reply,
          alertDraft,
        },
      ]);
      setIsTyping(false);
    }, 700);
  };

  const handleConfirmAlert = (draft: NonNullable<Message["alertDraft"]>, msgId: string) => {
    setConfirmedAlerts((prev) => ({ ...prev, [msgId]: true }));
    onTargetAlertCreated?.(draft.targetPrice, draft.direction);
  };

  return (
    <div className="flex flex-col h-full bg-[#1c1f22] border border-[#34383d] rounded-xl overflow-hidden shadow-card">
      {/* Header */}
      <div className="p-4 border-b border-[#34383d] bg-[#222529]/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#e9b957]/15 flex items-center justify-center text-[#e9b957]">
            <BotMessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#f5f5f5] flex items-center gap-1.5">
              <span>{symbol} AI Analyst</span>
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-[#e9b957]/40 text-[#e9b957]">
                Context Aware
              </Badge>
            </h4>
            <p className="text-[11px] text-[#a7adb4]">Scoped to {companyName} market intelligence</p>
          </div>
        </div>
        <div className="text-[10px] text-[#6b7280] flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-[#28b77a]" />
          <span>Analysis Only</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 min-h-[360px] max-h-[500px]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-xl p-3.5 text-xs leading-relaxed ${
                m.role === "user"
                  ? "bg-[#e9b957] text-[#151719] font-medium"
                  : "bg-[#292d31] text-[#f5f5f5] border border-[#34383d]"
              }`}
            >
              <div className="whitespace-pre-line">{m.content}</div>

              {/* Target Alert Draft Card if present */}
              {m.alertDraft && (
                <div className="mt-3 p-3 rounded-lg bg-[#151719] border border-[#e9b957]/40 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#e9b957]">
                    <span>Target Price Alert Confirmation</span>
                    <Badge variant="outline" className="text-[9px] border-[#e9b957]/40">
                      DRAFT
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#a7adb4]">
                    <div>
                      Instrument: <strong className="text-[#f5f5f5]">{m.alertDraft.symbol}</strong>
                    </div>
                    <div>
                      Target Price: <strong className="text-[#28b77a]">₹{m.alertDraft.targetPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                    </div>
                    <div>
                      Direction: <strong className="text-[#f5f5f5]">Cross {m.alertDraft.direction}</strong>
                    </div>
                    <div>
                      Trigger: <strong className="text-[#f5f5f5]">One-Time In-App</strong>
                    </div>
                  </div>

                  {confirmedAlerts[m.id] ? (
                    <div className="flex items-center gap-1.5 text-xs text-[#28b77a] font-semibold pt-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Target Alert Activated! Monitoring backend feed.</span>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => handleConfirmAlert(m.alertDraft!, m.id)}
                      className="w-full text-xs h-7 mt-1 bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-bold"
                    >
                      Confirm & Arm Alert
                    </Button>
                  )}
                </div>
              )}
            </div>
            <span className="text-[10px] text-[#6b7280] mt-1 px-1">
              {m.role === "user" ? "You" : "MarketMind AI"}
            </span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-1.5 text-xs text-[#a7adb4] bg-[#292d31] p-2.5 rounded-lg w-28 border border-[#34383d]">
            <Sparkles className="w-3.5 h-3.5 text-[#e9b957] animate-spin" />
            <span>Analyzing...</span>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div className="px-4 py-2 border-t border-[#34383d] bg-[#151719]/40 flex gap-1.5 overflow-x-auto no-scrollbar">
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="whitespace-nowrap px-2.5 py-1 rounded-full bg-[#292d31] border border-[#34383d] text-[11px] text-[#a7adb4] hover:text-[#e9b957] hover:border-[#e9b957]/50 transition-colors shrink-0 cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-[#34383d] bg-[#222529] flex items-center gap-2"
      >
        <Input
          placeholder={`Ask anything about ${symbol} or set price alert...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="bg-[#151719] border-[#34383d] text-xs h-9 focus:border-[#e9b957]"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim()}
          className="h-9 w-9 bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}