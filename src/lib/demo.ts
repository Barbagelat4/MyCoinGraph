import type { AssetQuote } from './types';

const DAY = 24 * 60 * 60 * 1000;

// Deterministic pseudo-random walk so demo data looks stable between reloads.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function walk(
  start: number,
  points: number,
  vol: number,
  seed: number,
  drift = 0,
): { price: number; time: number }[] {
  const rand = seeded(seed);
  const out = [];
  let price = start;
  for (let i = 0; i < points; i++) {
    price = price * (1 + (rand() - 0.5) * vol + drift);
    out.push({ price, time: 0 });
  }
  // normalize so last point equals `start` reversed... keep simple: return raw
  return out;
}

export const DEMO_QUOTES: Record<string, AssetQuote> = {
  BTC: {
    symbol: 'BTC',
    price: 97250,
    change24h: 2.4,
    series: [],
  },
  ETH: {
    symbol: 'ETH',
    price: 3420,
    change24h: -1.2,
    series: [],
  },
  SOL: {
    symbol: 'SOL',
    price: 188.4,
    change24h: 4.7,
    series: [],
  },
  ADA: {
    symbol: 'ADA',
    price: 0.85,
    change24h: 3.1,
    series: [],
  },
  XRP: {
    symbol: 'XRP',
    price: 2.15,
    change24h: -0.8,
    series: [],
  },
  DOGE: {
    symbol: 'DOGE',
    price: 0.38,
    change24h: 5.6,
    series: [],
  },
  AVAX: {
    symbol: 'AVAX',
    price: 42.5,
    change24h: 1.9,
    series: [],
  },
  'USD/CLP': {
    symbol: 'USD/CLP',
    price: 952.3,
    change24h: 0.3,
    series: [],
  },
  'EUR/USD': {
    symbol: 'EUR/USD',
    price: 1.045,
    change24h: -0.15,
    series: [],
  },
};

export function generateDemoSeries(
  symbol: string,
  timeframe: '1D' | '7D' | '1M',
): { time: number; price: number }[] {
  const base = DEMO_QUOTES[symbol]?.price ?? 100;
  const cfg = {
    '1D': { points: 48, step: (DAY / 48) * 1, vol: 0.006, seed: 11 },
    '7D': { points: 56, step: DAY / 8, vol: 0.02, seed: 23 },
    '1M': { points: 60, step: DAY / 2, vol: 0.035, seed: 37 },
  }[timeframe];

  const rand = seeded(cfg.seed + symbol.length * 7 + symbol.charCodeAt(0));
  const now = Date.now();
  const out = [];
  let price = base * (1 - (cfg.vol * cfg.points) / 2.2);
  for (let i = 0; i < cfg.points; i++) {
    price = price * (1 + (rand() - 0.48) * cfg.vol);
    out.push({ time: now - (cfg.points - 1 - i) * cfg.step, price });
  }
  // Anchor the last point to the quoted demo price
  const last = out[out.length - 1];
  const adj = base / last.price;
  return out.map((p) => ({ time: p.time, price: p.price * adj }));
}

export const USD_CLP_DEMO = 952.3;
