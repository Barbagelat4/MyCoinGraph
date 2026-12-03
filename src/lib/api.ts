import type { AssetQuote, Candle, Timeframe } from './types';
import { DEMO_QUOTES, generateDemoSeries, USD_CLP_DEMO } from './demo';

const CG_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  BNB: 'binancecoin',
  USDC: 'usd-coin',
  XRP: 'ripple',
  SOL: 'solana',
  TRX: 'tron',
  HYPE: 'hyperliquid',
  ZEC: 'zcash',
  DOGE: 'dogecoin',
  LEO: 'leo-token',
  XMR: 'monero',
  LINK: 'chainlink',
  ADA: 'cardano',
  USDe: 'ethena-usde',
  DAI: 'dai',
  XLM: 'stellar',
  BCH: 'bitcoin-cash',
  NEAR: 'near',
  LTC: 'litecoin',
  CC: 'canton',
  RLUSD: 'ripple-usd',
  UNI: 'uniswap',
  AVAX: 'avalanche-2',
  SHIB: 'shiba-inu',
  DOT: 'polkadot',
  POL: 'polygon-ecosystem-token',
  ICP: 'internet-computer',
  SUI: 'sui',
  APT: 'aptos',
  ARB: 'arbitrum',
  OP: 'optimism',
  FIL: 'filecoin',
  ATOM: 'cosmos',
};



const CG_DAYS: Record<Timeframe, string> = {
  '1D': '1',
  '7D': '7',
  '1M': '30',
};

function toCandles(values: [number, number][]): Candle[] {
  return values.map(([t, p]) => ({ time: t, price: p }));
}

async function fetchWithTimeout(url: string, ms = 8000): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

let quoteCache: { quotes: Record<string, AssetQuote>; isDemo: boolean } | null = null;
let lastQuoteFetch = 0;
const CACHE_TTL = 15_000; // 15 seconds cache for blazing fast switching

/**
 * Fetch quotes for the 3 cryptos + USD/CLP in parallel with caching.
 * Returns { quotes, isDemo } where isDemo means sample data was used.
 */
export async function fetchQuotes(force = false): Promise<{
  quotes: Record<string, AssetQuote>;
  isDemo: boolean;
}> {
  const now = Date.now();
  if (!force && quoteCache && now - lastQuoteFetch < CACHE_TTL) {
    return quoteCache;
  }

  const quotes: Record<string, AssetQuote> = {};
  let isDemo = false;

  const cgIdsString = Object.values(CG_IDS).join(',');
  const allCryptoSyms = Object.keys(CG_IDS);

  // Fetch crypto & fiat in parallel for maximum speed
  const [cgResult, clpResult, eurResult] = await Promise.allSettled([
    fetchWithTimeout(
      `https://api.coingecko.com/api/v3/simple/price?ids=${cgIdsString}&vs_currencies=usd&include_24hr_change=true`,
    ),
    fetchWithTimeout('https://mindicador.cl/api/dolar'),
    fetchWithTimeout('https://mindicador.cl/api/euro'),
  ]);

  // Process CoinGecko
  if (cgResult.status === 'fulfilled' && cgResult.value.ok) {
    try {
      const json = (await cgResult.value.json()) as Record<
        string,
        { usd: number; usd_24h_change?: number }
      >;
      for (const [sym, id] of Object.entries(CG_IDS)) {
        const d = json[id];
        if (!d || typeof d.usd !== 'number') throw new Error('bad shape');
        quotes[sym] = {
          symbol: sym,
          price: d.usd,
          change24h: d.usd_24h_change ?? 0,
          series: [],
        };
      }
    } catch {
      isDemo = true;
      for (const sym of allCryptoSyms) {
        quotes[sym] = { ...DEMO_QUOTES[sym] };
      }
    }
  } else {
    isDemo = true;
    for (const sym of allCryptoSyms) {
      quotes[sym] = { ...DEMO_QUOTES[sym] };
    }
  }

  // Process USD/CLP (mindicador.cl)
  if (clpResult.status === 'fulfilled' && clpResult.value.ok) {
    try {
      const json = (await clpResult.value.json()) as {
        serie: { fecha: string; valor: number }[];
      };
      const serie = json.serie?.filter((d) => typeof d.valor === 'number') ?? [];
      if (serie.length < 2) throw new Error('bad shape');
      const latest = serie[0].valor;
      const prev = serie[1].valor;
      quotes['USD/CLP'] = {
        symbol: 'USD/CLP',
        price: latest,
        change24h: ((latest - prev) / prev) * 100,
        series: serie
          .slice(0, 30)
          .reverse()
          .map((d) => ({ time: new Date(d.fecha).getTime(), price: d.valor })),
      };
    } catch {
      isDemo = true;
      quotes['USD/CLP'] = {
        symbol: 'USD/CLP',
        price: USD_CLP_DEMO,
        change24h: 0.3,
        series: generateDemoSeries('USD/CLP', '7D'),
      };
    }
  } else {
    isDemo = true;
    quotes['USD/CLP'] = {
      symbol: 'USD/CLP',
      price: USD_CLP_DEMO,
      change24h: 0.3,
      series: generateDemoSeries('USD/CLP', '7D'),
    };
  }

  // Process EUR/USD
  if (eurResult.status === 'fulfilled' && eurResult.value.ok) {
    try {
      const json = (await eurResult.value.json()) as {
        serie: { fecha: string; valor: number }[];
      };
      const serie = json.serie?.filter((d) => typeof d.valor === 'number') ?? [];
      if (serie.length < 2) throw new Error('bad shape');
      // mindicador euro is in CLP per EUR, so EUR/USD = euro_clp / usd_clp
      const euroClp = serie[0].valor;
      const usdClp = quotes['USD/CLP']?.price || 952;
      const eurUsd = euroClp / usdClp;
      const prevEuroClp = serie[1].valor;
      const prevEurUsd = prevEuroClp / usdClp;
      quotes['EUR/USD'] = {
        symbol: 'EUR/USD',
        price: eurUsd,
        change24h: ((eurUsd - prevEurUsd) / prevEurUsd) * 100,
        series: serie
          .slice(0, 30)
          .reverse()
          .map((d) => ({ time: new Date(d.fecha).getTime(), price: d.valor / usdClp })),
      };
    } catch {
      quotes['EUR/USD'] = { ...DEMO_QUOTES['EUR/USD'], series: generateDemoSeries('EUR/USD', '7D') };
    }
  } else {
    quotes['EUR/USD'] = { ...DEMO_QUOTES['EUR/USD'], series: generateDemoSeries('EUR/USD', '7D') };
  }

  quoteCache = { quotes, isDemo };
  lastQuoteFetch = now;
  return quoteCache;
}

/**
 * Fetch a price series for one symbol and timeframe.
 * Falls back to a realistic demo series when the API fails.
 */
export async function fetchSeries(
  symbol: string,
  timeframe: Timeframe,
): Promise<{ candles: Candle[]; isDemo: boolean }> {
  const cgId = CG_IDS[symbol];
  if (!cgId) {
    // USD/CLP: reuse whatever quote series exist, or generate demo
    const { quotes } = await fetchQuotesSilent();
    const serie = quotes['USD/CLP']?.series ?? [];
    if (serie.length > 2) return { candles: serie, isDemo: false };
    return { candles: generateDemoSeries('USD/CLP', timeframe), isDemo: true };
  }

  try {
    const res = await fetchWithTimeout(
      `https://api.coingecko.com/api/v3/coins/${cgId}/market_chart?vs_currency=usd&days=${CG_DAYS[timeframe]}`,
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { prices?: [number, number][] };
    const prices = json.prices ?? [];
    if (prices.length < 10) throw new Error('bad shape');
    return { candles: toCandles(prices), isDemo: false };
  } catch {
    return { candles: generateDemoSeries(symbol, timeframe), isDemo: true };
  }
}

async function fetchQuotesSilent(): Promise<{
  quotes: Record<string, AssetQuote>;
  isDemo: boolean;
}> {
  try {
    return await fetchQuotes();
  } catch {
    const quotes = { ...DEMO_QUOTES };
    return { quotes, isDemo: true };
  }
}
