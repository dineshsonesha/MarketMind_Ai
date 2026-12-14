import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type MarketInterval = '1m' | '5m' | '15m' | '1h' | '4h' | '1D' | '1W' | '1M';
export type MarketDataMode = 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'END_OF_DAY';

export interface MarketCandle {
  time: number | string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CandleResponse {
  symbol: string;
  exchange: string;
  interval: MarketInterval;
  dataMode: MarketDataMode;
  providerAsOf: string;
  candles: MarketCandle[];
}

export interface MarketNewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  sentiment: string | null;
}

@Injectable()
export class AlphaVantageProvider {
  constructor(private readonly config: ConfigService) {}

  async getCandles(
    symbol: string,
    exchange: string,
    interval: MarketInterval,
    limit: number,
  ): Promise<CandleResponse> {
    const normalizedSymbol = this.normalizeSymbol(symbol);
    const normalizedExchange = this.normalizeExchange(exchange);
    const providerSymbol = `${normalizedSymbol}.${normalizedExchange}`;
    let functionName: string;
    let seriesName: string;
    let providerInterval: string | undefined;
    let dataMode: MarketDataMode;

    switch (interval) {
      case '1m':
      case '5m':
      case '15m':
      case '1h':
      case '4h':
        functionName = 'TIME_SERIES_INTRADAY';
        providerInterval = {
          '1m': '1min',
          '5m': '5min',
          '15m': '15min',
          '1h': '60min',
          '4h': '60min',
        }[interval];
        seriesName = `Time Series (${providerInterval})`;
        dataMode = this.intradayDataMode();
        break;
      case '1D':
        functionName = 'TIME_SERIES_DAILY';
        seriesName = 'Time Series (Daily)';
        dataMode = 'END_OF_DAY';
        break;
      case '1W':
        functionName = 'TIME_SERIES_WEEKLY';
        seriesName = 'Weekly Time Series';
        dataMode = 'HISTORICAL';
        break;
      case '1M':
        functionName = 'TIME_SERIES_MONTHLY';
        seriesName = 'Monthly Time Series';
        dataMode = 'HISTORICAL';
        break;
    }

    const parameters: Record<string, string> = {
      function: functionName,
      symbol: providerSymbol,
      outputsize: 'compact',
    };
    if (providerInterval) {
      parameters.interval = providerInterval;
      const entitlement = this.config.get<string>('ALPHA_VANTAGE_ENTITLEMENT', 'realtime');
      if (entitlement !== 'historical') parameters.entitlement = entitlement;
    }

    const response = await this.request(parameters);
    const series = response[seriesName];
    if (!series || typeof series !== 'object' || Array.isArray(series)) {
      throw new BadGatewayException(
        'Alpha Vantage returned no data for this symbol and interval. Verify the exchange symbol and your plan access.',
      );
    }

    const candles = Object.entries(series as Record<string, Record<string, string>>)
      .map(([dateTime, values]) => ({
        time: this.toChartTime(dateTime, interval),
        open: this.readNumber(values['1. open']),
        high: this.readNumber(values['2. high']),
        low: this.readNumber(values['3. low']),
        close: this.readNumber(values['4. close']),
        volume: this.readNumber(values['5. volume'] ?? '0'),
      }))
      .sort((left, right) => this.timeValue(left.time) - this.timeValue(right.time));

    const completeCandles = candles.filter(
      (candle) =>
        Number.isFinite(candle.open) &&
        Number.isFinite(candle.high) &&
        Number.isFinite(candle.low) &&
        Number.isFinite(candle.close),
    );
    const aggregatedCandles = interval === '4h' ? this.aggregateFourHours(completeCandles) : completeCandles;
    const selectedCandles = aggregatedCandles.slice(-limit);
    if (selectedCandles.length === 0) {
      throw new BadGatewayException('Alpha Vantage returned no valid candles for this symbol and interval.');
    }

    return {
      symbol: normalizedSymbol,
      exchange: normalizedExchange,
      interval,
      dataMode,
      providerAsOf: this.providerTimestamp(selectedCandles[selectedCandles.length - 1].time),
      candles: selectedCandles,
    };
  }

  async testConnection() {
    const response = await this.request({
      function: 'SYMBOL_SEARCH',
      keywords: 'RELIANCE',
    });
    if (!Array.isArray(response.bestMatches)) {
      throw new BadGatewayException('Alpha Vantage did not return a valid symbol-search response.');
    }
  }

  async getNews(limit = 30): Promise<MarketNewsItem[]> {
    const response = await this.request({
      function: 'NEWS_SENTIMENT',
      sort: 'LATEST',
      limit: String(limit),
    });
    if (!Array.isArray(response.feed)) {
      throw new BadGatewayException('Alpha Vantage returned an invalid news response.');
    }

    return response.feed.flatMap((item: unknown) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return [];
      const article = item as Record<string, unknown>;
      const title = this.readString(article.title);
      const url = this.readString(article.url);
      const source = this.readString(article.source);
      const publishedAt = this.readString(article.time_published);
      if (!title || !url || !source || !publishedAt) return [];

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(url);
      } catch {
        return [];
      }
      if (parsedUrl.protocol !== 'https:') return [];

      return [{
        title,
        url: parsedUrl.toString(),
        source,
        publishedAt,
        sentiment: this.readString(article.overall_sentiment_label),
      }];
    });
  }

  private async request(parameters: Record<string, string>): Promise<Record<string, unknown>> {
    const apiKey =
      this.config.get<string>('ALPHA_VANTAGE_API_KEY') ??
      this.config.get<string>('alphavantagekey');
    if (!apiKey) {
      throw new ServiceUnavailableException('Set ALPHA_VANTAGE_API_KEY in the API environment to enable live market data.');
    }

    const url = new URL('https://www.alphavantage.co/query');
    for (const [name, value] of Object.entries(parameters)) {
      url.searchParams.set(name, value);
    }
    url.searchParams.set('apikey', apiKey);

    let response: Response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    } catch {
      throw new ServiceUnavailableException('Could not reach Alpha Vantage. Check network connectivity and try again.');
    }

    if (!response.ok) {
      throw new BadGatewayException(`Alpha Vantage returned HTTP ${response.status}.`);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new BadGatewayException('Alpha Vantage returned invalid JSON.');
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new BadGatewayException('Alpha Vantage returned an invalid response.');
    }

    const data = payload as Record<string, unknown>;
    if (data['Error Message']) {
      throw new BadRequestException('Alpha Vantage rejected the symbol or request parameters.');
    }
    if (data.Note) {
      throw new ServiceUnavailableException(
        'Alpha Vantage request quota reached. Wait for the provider quota to reset or use a plan with a higher request limit.',
      );
    }
    if (data.Information) {
      throw new ServiceUnavailableException(
        'Alpha Vantage denied this data request. Intraday candles require a premium entitlement; select daily data or check the API plan.',
      );
    }

    return data;
  }

  private normalizeSymbol(symbol: string) {
    const value = symbol.trim().toUpperCase();
    if (!/^[A-Z0-9._-]{1,24}$/.test(value)) {
      throw new BadRequestException('Invalid stock symbol.');
    }
    return value;
  }

  private normalizeExchange(exchange: string) {
    if (typeof exchange !== 'string') {
      throw new BadRequestException('Exchange must be NSE or BSE.');
    }
    const value = exchange.trim().toUpperCase();
    if (value !== 'NSE' && value !== 'BSE') {
      throw new BadRequestException('Only NSE and BSE symbols are supported by this market-data adapter.');
    }
    return value;
  }

  private intradayDataMode(): MarketDataMode {
    const entitlement = this.config.get<string>('ALPHA_VANTAGE_ENTITLEMENT', 'realtime');
    if (entitlement === 'realtime') return 'REALTIME';
    if (entitlement === 'delayed') return 'DELAYED';
    if (entitlement === 'historical') return 'HISTORICAL';
    throw new BadRequestException('ALPHA_VANTAGE_ENTITLEMENT must be realtime, delayed, or historical.');
  }

  private toChartTime(dateTime: string, interval: MarketInterval) {
    if (interval === '1D' || interval === '1W' || interval === '1M') return dateTime;
    const parts = dateTime.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (!parts) throw new BadGatewayException('Alpha Vantage returned an invalid intraday timestamp.');
    const [, year, month, day, hour, minute, second = '0'] = parts;
    const indiaOffsetMinutes = 330;
    return Math.floor(
      (Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)) -
        indiaOffsetMinutes * 60_000) /
        1000,
    );
  }

  private timeValue(time: number | string) {
    return typeof time === 'number' ? time : Date.parse(time);
  }

  private providerTimestamp(time: number | string) {
    return typeof time === 'number' ? new Date(time * 1000).toISOString() : time;
  }

  private readNumber(value: string) {
    const result = Number(value);
    if (!Number.isFinite(result)) throw new BadGatewayException('Alpha Vantage returned an invalid numeric value.');
    return result;
  }

  private readString(value: unknown): string | null {
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }

  private aggregateFourHours(candles: MarketCandle[]) {
    const groups = new Map<string, MarketCandle[]>();
    for (const candle of candles) {
      const day = new Date(Number(candle.time) * 1000).toISOString().slice(0, 10);
      const dayCandles = groups.get(day) ?? [];
      dayCandles.push(candle);
      groups.set(day, dayCandles);
    }

    const aggregated: MarketCandle[] = [];
    for (const dayCandles of groups.values()) {
      for (let index = 0; index < dayCandles.length; index += 4) {
        const group = dayCandles.slice(index, index + 4);
        const first = group[0];
        const last = group[group.length - 1];
        if (!first || !last) continue;
        aggregated.push({
          time: first.time,
          open: first.open,
          high: Math.max(...group.map((candle) => candle.high)),
          low: Math.min(...group.map((candle) => candle.low)),
          close: last.close,
          volume: group.reduce((sum, candle) => sum + candle.volume, 0),
        });
      }
    }
    return aggregated;
  }
}
