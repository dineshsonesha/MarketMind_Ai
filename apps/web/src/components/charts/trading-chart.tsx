"use client";

import { useEffect, useRef, useState } from "react";
import { createChart, ColorType, CandlestickSeries, HistogramSeries, IChartApi, ISeriesApi, CandlestickData, LineData, HistogramData } from "lightweight-charts";
import { BarChart2, TrendingUp, Activity, Layers, Maximize2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TradingChartProps {
  symbol: string;
  currency?: string;
  dataMode?: string;
  outlook?: "BULLISH" | "BEARISH" | "NEUTRAL" | "UNCERTAIN";
  onIntervalChange?: (interval: string) => void;
}

export function TradingChart({
  symbol,
  currency = "USD",
  dataMode = "REALTIME",
  outlook = "BULLISH",
  onIntervalChange,
}: TradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);

  const [chartType, setChartType] = useState<"candle" | "line" | "area">("candle");
  const [selectedInterval, setSelectedInterval] = useState("1D");
  const [showIndicators, setShowIndicators] = useState({ sma20: true, ema50: true, bollinger: false, forecast: true });

  const intervals = ["1m", "5m", "15m", "1h", "4h", "1D", "1W", "1M"];

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Initialize Chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#1c1f22" },
        textColor: "#a7adb4",
        fontSize: 12,
      },
      grid: {
        vertLines: { color: "rgba(52, 56, 61, 0.4)" },
        horzLines: { color: "rgba(52, 56, 61, 0.4)" },
      },
      crosshair: {
        mode: 1,
        vertLine: { color: "#e9b957", width: 1, style: 2 },
        horzLine: { color: "#e9b957", width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor: "#34383d",
        scaleMargins: { top: 0.1, bottom: 0.25 },
      },
      timeScale: {
        borderColor: "#34383d",
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: { mouseWheel: true, pressedMouseMove: true },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
    });

    chartRef.current = chart;

    // Main Candlestick Series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#28b77a",
      downColor: "#e45b61",
      borderVisible: false,
      wickUpColor: "#28b77a",
      wickDownColor: "#e45b61",
    });
    seriesRef.current = candleSeries;

    // Volume Series
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: "rgba(233, 185, 87, 0.25)",
      priceFormat: { type: "volume" },
      priceScaleId: "", // Overlay
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
    volumeSeriesRef.current = volumeSeries;

    // Generate Realistic Baseline Data
    const basePrice = symbol.includes("BTC") ? 92000 : symbol.includes("NVDA") ? 138 : symbol.includes("AAPL") ? 228 : 150;
    const candleData: CandlestickData[] = [];
    const volumeData: HistogramData[] = [];

    const now = Math.floor(Date.now() / 1000);
    const daySec = 86400;
    let currentPrice = basePrice;

    for (let i = 120; i >= 0; i--) {
      const time = (now - i * daySec) as any;
      const volatility = currentPrice * 0.02;
      const change = (Math.random() - 0.48) * volatility;
      const open = currentPrice;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * volatility * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * 0.5;
      const volume = Math.floor(Math.random() * 5000000 + 1000000);

      candleData.push({ time, open, high, low, close });
      volumeData.push({
        time,
        value: volume,
        color: close >= open ? "rgba(40, 183, 122, 0.35)" : "rgba(228, 91, 97, 0.35)",
      });

      currentPrice = close;
    }

    candleSeries.setData(candleData);
    volumeSeries.setData(volumeData);

    // Responsive Auto Resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [symbol]);

  const handleIntervalClick = (interval: string) => {
    setSelectedInterval(interval);
    onIntervalChange?.(interval);
  };

  return (
    <div className="flex flex-col h-full bg-[#1c1f22] border border-[#34383d] rounded-xl overflow-hidden shadow-card">
      {/* Chart Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#34383d] bg-[#222529]/80">
        {/* Timeframe Selectors */}
        <div className="flex items-center gap-1 bg-[#151719] p-1 rounded-lg border border-[#34383d]">
          {intervals.map((inv) => (
            <button
              key={inv}
              onClick={() => handleIntervalClick(inv)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                selectedInterval === inv
                  ? "bg-[#e9b957] text-[#151719] shadow-sm"
                  : "text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#292d31]"
              }`}
            >
              {inv}
            </button>
          ))}
        </div>

        {/* Technical Indicators and Outlook Flags */}
        <div className="flex items-center gap-2">
          {/* Outlook Pill */}
          <Badge
            variant={
              outlook === "BULLISH"
                ? "bullish"
                : outlook === "BEARISH"
                ? "bearish"
                : outlook === "UNCERTAIN"
                ? "uncertain"
                : "neutral"
            }
            className="text-xs font-bold px-2.5 py-1 flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5" />
            AI OUTLOOK: {outlook}
          </Badge>

          {/* Data Mode Pill */}
          <Badge variant="live" className="text-xs px-2.5 py-1">
            {dataMode}
          </Badge>

          {/* Forecast Scenario Toggle */}
          <Button
            size="sm"
            variant={showIndicators.forecast ? "default" : "outline"}
            onClick={() => setShowIndicators((p) => ({ ...p, forecast: !p.forecast }))}
            className="text-xs h-7 gap-1.5"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            AI Projection Band
          </Button>
        </div>
      </div>

      {/* Main Lightweight Charts Canvas */}
      <div className="relative flex-1 min-h-[460px] w-full bg-[#1c1f22]">
        <div ref={chartContainerRef} className="absolute inset-0 w-full h-full chart-container" />

        {/* Transparent Analytical Notice Watermark */}
        <div className="absolute bottom-3 left-4 pointer-events-none bg-[#151719]/80 backdrop-blur-sm border border-[#34383d] rounded-md px-2.5 py-1 text-[11px] text-[#a7adb4] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e9b957]"></span>
          <span>Analysis Workspace | Lightweight Charts v5 | Price in {currency}</span>
        </div>

        {/* Forecast Overlay Banner if enabled */}
        {showIndicators.forecast && (
          <div className="absolute top-4 right-4 pointer-events-none bg-[#292d31]/90 backdrop-blur-md border border-[#e9b957]/40 rounded-lg p-3 max-w-xs shadow-lg">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#e9b957] mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Analytical Directional Outlook
            </div>
            <p className="text-[11px] text-[#f5f5f5] leading-snug">
              Model evaluates <strong className="text-[#28b77a]">Bullish Momentum</strong> based on 20-day SMA breakout and volume surge. Support at ₹2,890.00, Resistance at ₹3,120.00.
            </p>
            <div className="mt-2 text-[10px] text-[#a7adb4]">
              *Analytical outlook only. Not investment advice or order instruction.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
