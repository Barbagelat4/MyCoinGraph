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
  BTC: { symbol: 'BTC', price: 57076.06, change24h: 2.4, series: [] },
  ETH: { symbol: 'ETH', price: 1589.87, change24h: -1.2, series: [] },
  USDT: { symbol: 'USDT', price: 0.9985, change24h: 0.01, series: [] },
  BNB: { symbol: 'BNB', price: 547.10, change24h: 1.5, series: [] },
  USDC: { symbol: 'USDC', price: 0.9996, change24h: 0.0, series: [] },
  XRP: { symbol: 'XRP', price: 0.9036, change24h: 3.2, series: [] },
  SOL: { symbol: 'SOL', price: 68.35, change24h: 4.7, series: [] },
  TRX: { symbol: 'TRX', price: 0.2888, change24h: 0.5, series: [] },
  HYPE: { symbol: 'HYPE', price: 61.81, change24h: 8.1, series: [] },
  ZEC: { symbol: 'ZEC', price: 742.55, change24h: -2.3, series: [] },
  DOGE: { symbol: 'DOGE', price: 0.0563, change24h: 5.6, series: [] },
  LEO: { symbol: 'LEO', price: 9.3150, change24h: 0.1, series: [] },
  XMR: { symbol: 'XMR', price: 380.26, change24h: -0.5, series: [] },
  LINK: { symbol: 'LINK', price: 8.6790, change24h: 1.2, series: [] },
  ADA: { symbol: 'ADA', price: 0.1411, change24h: 3.1, series: [] },
  USDe: { symbol: 'USDe', price: 0.9995, change24h: 0.0, series: [] },
  DAI: { symbol: 'DAI', price: 0.9995, change24h: 0.0, series: [] },
  XLM: { symbol: 'XLM', price: 0.1176, change24h: 1.8, series: [] },
  BCH: { symbol: 'BCH', price: 206.66, change24h: -1.0, series: [] },
  NEAR: { symbol: 'NEAR', price: 3.1050, change24h: 2.2, series: [] },
  LTC: { symbol: 'LTC', price: 40.44, change24h: -0.4, series: [] },
  CC: { symbol: 'CC', price: 0.0737, change24h: 0.9, series: [] },
  RLUSD: { symbol: 'RLUSD', price: 1.0000, change24h: 0.0, series: [] },
  UNI: { symbol: 'UNI', price: 4.5820, change24h: 3.5, series: [] },
  AVAX: { symbol: 'AVAX', price: 6.1900, change24h: 1.9, series: [] },
  SHIB: { symbol: 'SHIB', price: 0.000022, change24h: 4.1, series: [] },
  DOT: { symbol: 'DOT', price: 6.45, change24h: -0.8, series: [] },
  POL: { symbol: 'POL', price: 0.52, change24h: 1.4, series: [] },
  ICP: { symbol: 'ICP', price: 8.12, change24h: 2.5, series: [] },
  SUI: { symbol: 'SUI', price: 3.25, change24h: 6.7, series: [] },
  APT: { symbol: 'APT', price: 5.80, change24h: 1.1, series: [] },
  ARB: { symbol: 'ARB', price: 0.65, change24h: -1.5, series: [] },
  OP: { symbol: 'OP', price: 1.42, change24h: 2.0, series: [] },
  FIL: { symbol: 'FIL', price: 4.10, change24h: -0.3, series: [] },
  ATOM: { symbol: 'ATOM', price: 5.25, change24h: 0.8, series: [] },
  'USD/CLP': { symbol: 'USD/CLP', price: 1011.0, change24h: 0.3, series: [] },
  'EUR/USD': { symbol: 'EUR/USD', price: 1.045, change24h: -0.15, series: [] },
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
