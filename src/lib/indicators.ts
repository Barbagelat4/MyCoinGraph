import type { Candle } from './types';

/** Simple Moving Average over candle prices. */
export function sma(data: Candle[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i].price;
    if (i >= period) sum -= data[i - period].price;
    out.push(i >= period - 1 ? sum / period : null);
  }
  return out;
}

/** RSI(14) using Wilder's smoothing. Returns null when not enough data. */
export function rsi(data: Candle[], period = 14): number | null {
  if (data.length < period + 1) return null;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = data[i].price - data[i - 1].price;
    if (diff >= 0) gain += diff;
    else loss -= diff;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  for (let i = period + 1; i < data.length; i++) {
    const diff = data[i].price - data[i - 1].price;
    avgGain = (avgGain * (period - 1) + Math.max(diff, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-diff, 0)) / period;
  }
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export type RsiLabel = 'Zona baja / Posible rebote' | 'Equilibrado' | 'Zona alta';

export function rsiLabel(value: number | null): RsiLabel | 'Sin datos' {
  if (value === null) return 'Sin datos';
  if (value < 35) return 'Zona baja / Posible rebote';
  if (value > 65) return 'Zona alta';
  return 'Equilibrado';
}

export type Signal = 'green' | 'yellow' | 'red';

/** Simple traffic-light: combines RSI with recent trend. */
export function opportunitySignal(
  rsiValue: number | null,
  candles: Candle[],
): Signal {
  if (rsiValue === null || candles.length < 2) return 'yellow';
  const first = candles.slice(-8)[0]?.price ?? candles[0].price;
  const last = candles[candles.length - 1].price;
  const trend = last >= first;
  if (rsiValue < 35 && trend) return 'green';
  if (rsiValue > 70 || (!trend && rsiValue > 55)) return 'red';
  return 'yellow';
}
