import type { Candle } from '@/lib/types';

interface PriceChartProps {
  candles: Candle[];
  showSma: boolean;
  color: string;
}

function buildPath(
  candles: Candle[],
  width: number,
  height: number,
  min: number,
  max: number,
): string {
  const range = max - min || 1;
  const step = candles.length > 1 ? width / (candles.length - 1) : width;
  return candles
    .map((c, i) => {
      const x = i * step;
      const y = height - ((c.price - min) / range) * height;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

export default function PriceChart({ candles, showSma, color }: PriceChartProps) {
  const W = 800;
  const H = 260;
  const PAD = 8;

  if (candles.length < 2) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Cargando gráfico…
      </div>
    );
  }

  const prices = candles.map((c) => c.price);
  let min = Math.min(...prices);
  let max = Math.max(...prices);
  const pad = (max - min) * 0.08 || max * 0.01;
  min -= pad;
  max += pad;

  const range = max - min;
  const line = buildPath(candles, W - PAD * 2, H - PAD * 2, min, max);
  const areaPath = `${line} L${W - PAD},${H - PAD} L${PAD},${H - PAD} Z`;

  // SMA(10) overlay
  let smaPath = '';
  if (showSma && candles.length >= 10) {
    const period = 10;
    const pts: [number, number][] = [];
    let sum = 0;
    for (let i = 0; i < candles.length; i++) {
      sum += candles[i].price;
      if (i >= period) sum -= candles[i - period].price;
      if (i >= period - 1) {
        const x = PAD + (i / (candles.length - 1)) * (W - PAD * 2);
        const y = PAD + (H - PAD * 2) * (1 - (sum / period - min) / range);
        pts.push([x, y]);
      }
    }
    smaPath = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  }

  const first = candles[0].price;
  const last = candles[candles.length - 1].price;
  const up = last >= first;
  const stroke = up ? color : '#f87171';
  const gradientId = `grad-${up ? 'up' : 'down'}`;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height: 260 }}
        preserveAspectRatio="none"
        role="img"
        aria-label="Gráfico de precios"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD}
            x2={W - PAD}
            y1={PAD + f * (H - PAD * 2)}
            y2={PAD + f * (H - PAD * 2)}
            stroke="#1e293b"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        ))}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {smaPath && (
          <path
            d={smaPath}
            fill="none"
            stroke="#eab308"
            strokeWidth="2"
            strokeDasharray="6 4"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {showSma && smaPath && (
        <div className="absolute right-2 top-2 flex items-center gap-1.5 rounded-md bg-slate-900/80 px-2 py-1 text-[11px] text-slate-300">
          <span className="inline-block h-0.5 w-4" style={{ background: '#eab308' }} />
          SMA 10
        </div>
      )}
    </div>
  );
}
