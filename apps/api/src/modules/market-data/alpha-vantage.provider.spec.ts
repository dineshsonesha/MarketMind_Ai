import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AlphaVantageProvider } from './alpha-vantage.provider.js';

describe('AlphaVantageProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns sorted provider candles and preserves the configured entitlement', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          'Meta Data': { '2. Symbol': 'RELIANCE.NSE' },
          'Time Series (5min)': {
            '2026-11-27 09:20:00': {
              '1. open': '101',
              '2. high': '103',
              '3. low': '100',
              '4. close': '102',
              '5. volume': '1200',
            },
            '2026-11-27 09:15:00': {
              '1. open': '99',
              '2. high': '102',
              '3. low': '98',
              '4. close': '101',
              '5. volume': '1000',
            },
          },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const config = new ConfigService({
      ALPHA_VANTAGE_API_KEY: 'test-key',
      ALPHA_VANTAGE_ENTITLEMENT: 'delayed',
    });

    const result = await new AlphaVantageProvider(config).getCandles(
      'RELIANCE',
      'NSE',
      '5m',
      10,
    );

    expect(result.dataMode).toBe('DELAYED');
    expect(result.candles.map((candle) => candle.close)).toEqual([101, 102]);
    expect(Number(result.candles[0].time)).toBeLessThan(Number(result.candles[1].time));
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('returns real daily candles with an end-of-day data mode', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            'Time Series (Daily)': {
              '2026-11-28': {
                '1. open': '101',
                '2. high': '103',
                '3. low': '100',
                '4. close': '102',
                '5. volume': '1200',
              },
              '2026-11-27': {
                '1. open': '99',
                '2. high': '102',
                '3. low': '98',
                '4. close': '101',
                '5. volume': '1000',
              },
            },
          }),
          { status: 200 },
        ),
      ),
    );

    const result = await new AlphaVantageProvider(
      new ConfigService({ ALPHA_VANTAGE_API_KEY: 'test-key' }),
    ).getCandles('RELIANCE', 'NSE', '1D', 10);

    expect(result.dataMode).toBe('END_OF_DAY');
    expect(result.candles.map((candle) => candle.close)).toEqual([101, 102]);
    expect(result.providerAsOf).toBe('2026-11-28');
  });

  it('fails explicitly when the API key is missing', async () => {
    const provider = new AlphaVantageProvider(new ConfigService({}));

    await expect(provider.getCandles('RELIANCE', 'NSE', '5m', 10)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('accepts the existing lowercase API key environment name', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ bestMatches: [] }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const provider = new AlphaVantageProvider(
      new ConfigService({ alphavantagekey: 'test-key' }),
    );

    await expect(provider.testConnection()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('does not replace provider rate-limit responses with sample data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ Note: 'API call frequency is limited.' }), { status: 200 }),
      ),
    );
    const config = new ConfigService({ ALPHA_VANTAGE_API_KEY: 'test-key' });
    const provider = new AlphaVantageProvider(config);

    await expect(provider.getCandles('RELIANCE', 'NSE', '5m', 10)).rejects.toThrow(
      'request quota reached',
    );
  });

  it('explains that intraday data requires a premium entitlement', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ Information: 'Premium endpoint.' }), { status: 200 }),
      ),
    );
    const provider = new AlphaVantageProvider(
      new ConfigService({ ALPHA_VANTAGE_API_KEY: 'test-key' }),
    );

    await expect(provider.getCandles('RELIANCE', 'NSE', '5m', 10)).rejects.toThrow(
      'Intraday candles require a premium entitlement',
    );
  });

  it('returns provider news links and filters malformed items', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            feed: [
              {
                title: 'Market report',
                url: 'https://news.example/article',
                source: 'Example News',
                time_published: '20261129T020000',
                overall_sentiment_label: 'Neutral',
              },
              {
                title: 'Invalid protocol',
                url: 'javascript:alert(1)',
                source: 'Example News',
                time_published: '20261129T020000',
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );
    const provider = new AlphaVantageProvider(
      new ConfigService({ ALPHA_VANTAGE_API_KEY: 'test-key' }),
    );

    await expect(provider.getNews()).resolves.toEqual([
      {
        title: 'Market report',
        url: 'https://news.example/article',
        source: 'Example News',
        publishedAt: '20261129T020000',
        sentiment: 'Neutral',
      },
    ]);
  });
});
