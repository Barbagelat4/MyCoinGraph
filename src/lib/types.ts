export interface Candle {
  time: number; // ms epoch
  price: number;
}

export interface AssetQuote {
  symbol: string;
  price: number; // USD (or CLP per USD for USD/CLP)
  change24h: number; // percent
  series: Candle[]; // 1D series for sparkline / fallback
}

export type Timeframe = '1D' | '7D' | '1M';

export interface Trade {
  id: string;
  side: 'buy' | 'sell';
  asset: string;
  quantity: number;
  price: number;
  created_at: string;
}

export interface Position {
  asset: string;
  quantity: number;
  avg_cost: number;
}
