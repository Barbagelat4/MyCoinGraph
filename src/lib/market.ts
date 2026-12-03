export interface AssetInfo {
  symbol: string;
  name: string;
  color: string;
  isFiat: boolean;
}

export const ASSETS = ['BTC', 'ETH', 'SOL', 'ADA', 'XRP', 'DOGE', 'AVAX', 'USD/CLP', 'EUR/USD'] as const;
export type Asset = (typeof ASSETS)[number];

export const ASSET_INFO: Record<Asset, AssetInfo> = {
  BTC: { symbol: 'BTC', name: 'Bitcoin', color: '#f7931a', isFiat: false },
  ETH: { symbol: 'ETH', name: 'Ethereum', color: '#627eea', isFiat: false },
  SOL: { symbol: 'SOL', name: 'Solana', color: '#14f195', isFiat: false },
  ADA: { symbol: 'ADA', name: 'Cardano', color: '#0033ad', isFiat: false },
  XRP: { symbol: 'XRP', name: 'Ripple', color: '#23292f', isFiat: false },
  DOGE: { symbol: 'DOGE', name: 'Dogecoin', color: '#c2a633', isFiat: false },
  AVAX: { symbol: 'AVAX', name: 'Avalanche', color: '#e84142', isFiat: false },
  'USD/CLP': { symbol: 'USD/CLP', name: 'Dólar observado', color: '#38bdf8', isFiat: true },
  'EUR/USD': { symbol: 'EUR/USD', name: 'Euro / Dólar', color: '#3b82f6', isFiat: true },
};
