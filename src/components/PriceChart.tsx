import { useState } from 'react';
import type { Candle } from '@/lib/types';

interface PriceChartProps {
  candles: Candle[];
  showSma: boolean;
  color: string;
}

export default function PriceChart({ candles, showSma, color }: PriceChartProps) {
  const W = 900;
  const H = 320;
  const PAD = 40;
  const [hi, setHi] = useState<number | null>(null);

  if (candles.length < 2) {
    return <div className="flex h-72 items-center justify-center text-sm text-slate-500">Cargando gráfico…</div>;
  }

  const prices = candles.map((c) => c.price);
  let min = Math.min(...prices);
  let max = Math.max(...prices);
  const pad = (max - min) * 0.08 || max * 0.01;
  min -= pad;
  max += pad;

  const range = max - min || 1;
  const chartW = W - PAD * 2;
  const chartH = H - PAD * 2;
  const getX = (i: number) => PAD + (i / (candles.length - 1)) * chartW;
  const getY = (p: number) => PAD + chartH * (1 - (p - min) / range);

  const line = candles.map((c, i) => `${i === 0 ? 'M' : 'L'}${getX(i).toFixed(1)},${getY(c.price).toFixed(1)}`).join(' ');
  const areaPath = `${line} L${getX(candles.length - 1)},${H - PAD} L${PAD},${H - PAD} Z`;

  let smaPath = '';
  if (showSma && candles.length >= 10) {
    const pts: [number, number][] = [];
    let sum = 0;
    for (let i = 0; i < candles.length; i++) {
      sum += candles[i].price;
      if (i >= 10) sum -= candles[i - 10].price;
      if (i >= 9) pts.push([getX(i), getY(sum / 10)]);
    }
    smaPath = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  }

  const first = candles[0].price;
  const last = candles[candles.length - 1].price;
  const up = last >= first;
  const stroke = up ? color : '#f87171';
  const gradId = `grad-${up ? 'up' : 'down'}`;

  const idx = hi !== null ? hi : candles.length - 1;
  const activePrice = (candles[idx] ?? candles[candles.length - 1]).price;
  const activeTime = new Date((candles[idx] ?? candles[candles.length - 1]).time).toLocaleTimeString('es-CL', { timeStyle: 'medium' });
  const pctChange = ((activePrice - first) / first) * 100;

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHi(Math.round(relX * (candles.length - 1)));
  };

  const gridPrices = [min + range * 0.25, min + range * 0.5, min + range * 0.75, max];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 mb-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-lg font-bold text-white">${activePrice.toLocaleString('en-US', { maximumFractionDigits: activePrice < 10 ? 4 : 2 })}</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${pctChange >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
            {pctChange >= 0 ? '+' : ''}{pctChange.toFixed(2)}%
          </span>
          <span className="text-xs text-slate-400">| {activeTime}</span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden cursor-crosshair">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" style={{ maxHeight: 340 }} onMouseMove={handleMove} onMouseLeave={() => setHi(null)}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.35" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
            </filter>
          </defs>

          {gridPrices.map((p, i) => (
            <g key={i}>
              <line x1={PAD} x2={W - PAD} y1={getY(p)} y2={getY(p)} stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              <text x={W - PAD + 8} y={getY(p) + 4} fill="#64748b" fontSize="10" fontFamily="monospace">${p >= 1000 ? p.toLocaleString('en-US', { maximumFractionDigits: 0 }) : p.toFixed(2)}</text>
            </g>
          ))}

          <path d={areaPath} fill={`url(#${gradId})`} />
          {showSma && smaPath && <path d={smaPath} fill="none" stroke="#eab308" strokeWidth="2" strokeDasharray="5 3" />}
          <path d={line} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" />

          {hi !== null && (
            <g>
              <line x1={getX(idx)} x2={getX(idx)} y1={PAD} y2={H - PAD} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
              <line x1={PAD} x2={W - PAD} y1={getY(activePrice)} y2={getY(activePrice)} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
              <circle cx={getX(idx)} cy={getY(activePrice)} r="6" fill={stroke} stroke="#ffffff" strokeWidth="2" className="animate-pulse" />
            </g>
          )}

          {hi === null && <circle cx={getX(candles.length - 1)} cy={getY(last)} r="5" fill={stroke} stroke="#ffffff" strokeWidth="2" />}
        </svg>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-2.5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: stroke }} /><span className="font-medium text-slate-300">Precio en vivo</span></div>
          {showSma && <div className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-amber-400" /><span className="font-medium text-slate-300">SMA 10</span></div>}
        </div>
        <p className="text-[11px] text-slate-500">Mueve el cursor</p>
      </div>
    </div>
  );
}

