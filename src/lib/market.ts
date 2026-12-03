export interface AssetInfo {
  symbol: string;
  name: string;
  color: string;
  isFiat: boolean;
}

export const ASSETS = [
  'BTC', 'ETH', 'USDT', 'BNB', 'USDC', 'XRP', 'SOL', 'TRX', 'HYPE', 'ZEC',
  'DOGE', 'LEO', 'XMR', 'LINK', 'ADA', 'USDe', 'DAI', 'XLM', 'BCH', 'NEAR',
  'LTC', 'CC', 'RLUSD', 'UNI', 'AVAX', 'USD/CLP', 'EUR/USD'
] as const;

export type Asset = (typeof ASSETS)[number];

export const ASSET_INFO: Record<Asset, AssetInfo> = {
  BTC: { symbol: 'BTC', name: 'Bitcoin', color: '#f7931a', isFiat: false },
  ETH: { symbol: 'ETH', name: 'Ethereum', color: '#627eea', isFiat: false },
  USDT: { symbol: 'USDT', name: 'Tether', color: '#26a17b', isFiat: false },
  BNB: { symbol: 'BNB', name: 'BNB', color: '#f3ba2f', isFiat: false },
  USDC: { symbol: 'USDC', name: 'USD Coin', color: '#2775ca', isFiat: false },
  XRP: { symbol: 'XRP', name: 'XRP', color: '#23292f', isFiat: false },
  SOL: { symbol: 'SOL', name: 'Solana', color: '#14f195', isFiat: false },
  TRX: { symbol: 'TRX', name: 'TRON', color: '#ff0013', isFiat: false },
  HYPE: { symbol: 'HYPE', name: 'Hyperliquid', color: '#00f2fe', isFiat: false },
  ZEC: { symbol: 'ZEC', name: 'Zcash', color: '#f4b728', isFiat: false },
  DOGE: { symbol: 'DOGE', name: 'Dogecoin', color: '#c2a633', isFiat: false },
  LEO: { symbol: 'LEO', name: 'UNUS SED LEO', color: '#0052cc', isFiat: false },
  XMR: { symbol: 'XMR', name: 'Monero', color: '#ff6600', isFiat: false },
  LINK: { symbol: 'LINK', name: 'Chainlink', color: '#375bd2', isFiat: false },
  ADA: { symbol: 'ADA', name: 'Cardano', color: '#0033ad', isFiat: false },
  USDe: { symbol: 'USDe', name: 'Ethena USDe', color: '#45b6fe', isFiat: false },
  DAI: { symbol: 'DAI', name: 'Dai', color: '#f5ac37', isFiat: false },
  XLM: { symbol: 'XLM', name: 'Stellar', color: '#14b6eb', isFiat: false },
  BCH: { symbol: 'BCH', name: 'Bitcoin Cash', color: '#8dc351', isFiat: false },
  NEAR: { symbol: 'NEAR', name: 'NEAR Protocol', color: '#000000', isFiat: false },
  LTC: { symbol: 'LTC', name: 'Litecoin', color: '#bfbbbb', isFiat: false },
  CC: { symbol: 'CC', name: 'Canton', color: '#7c3aed', isFiat: false },
  RLUSD: { symbol: 'RLUSD', name: 'Ripple USD', color: '#0085ff', isFiat: false },
  UNI: { symbol: 'UNI', name: 'Uniswap', color: '#ff007a', isFiat: false },
  AVAX: { symbol: 'AVAX', name: 'Avalanche', color: '#e84142', isFiat: false },
  'USD/CLP': { symbol: 'USD/CLP', name: 'Dólar observado', color: '#38bdf8', isFiat: true },
  'EUR/USD': { symbol: 'EUR/USD', name: 'Euro / Dólar', color: '#3b82f6', isFiat: true },
};

