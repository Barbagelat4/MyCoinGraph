import { rsiLabel, type Signal } from '@/lib/indicators';

interface StatCardsProps {
  symbol: string;
  price: number;
  change24h: number;
  rsiValue: number | null;
  signal: Signal;
  isFiat: boolean;
  isDemo: boolean;
}

const fmtUSD = (n: number) =>
  n >= 1000
    ? n.toLocaleString('en-US', { maximumFractionDigits: 0 })
    : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SIGNAL_META: Record<Signal, { label: string; dot: string; ring: string; text: string }> = {
  green: { label: 'Buena oportunidad', dot: 'bg-emerald-400', ring: 'bg-emerald-500/15', text: 'text-emerald-300' },
  yellow: { label: 'Neutral', dot: 'bg-amber-400', ring: 'bg-amber-500/15', text: 'text-amber-300' },
  red: { label: 'Precaución', dot: 'bg-red-400', ring: 'bg-red-500/15', text: 'text-red-300' },
};

export default function StatCards({
  symbol,
  price,
  change24h,
  rsiValue,
  signal,
  isFiat,
}: Omit<StatCardsProps, 'isDemo'>) {
  const meta = SIGNAL_META[signal];
  const changeColor = change24h >= 0 ? 'text-emerald-400' : 'text-red-400';
  const unit = isFiat ? 'CLP' : 'USD';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Precio actual ({unit})
        </p>
        <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
          {isFiat ? '$' : '$'}
          {fmtUSD(price)}
        </p>
        <p className={`mt-1 text-sm font-medium ${changeColor}`}>
          {change24h >= 0 ? '▲' : '▼'} {Math.abs(change24h).toFixed(2)}% (24h)
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          RSI (14)
        </p>
        <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
          {rsiValue === null ? '—' : rsiValue.toFixed(1)}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-300">{rsiLabel(rsiValue)}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Semáforo de oportunidad
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${meta.ring}`}>
            <span className={`h-5 w-5 rounded-full ${meta.dot} shadow-[0_0_12px_currentColor]`} />
          </span>
          <span className={`text-sm font-semibold ${meta.text}`}>{meta.label}</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">RSI + tendencia reciente</p>
      </div>

      <div className="hidden rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:block">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Ver en pesos chilenos
        </p>
        <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
          ${Math.round(price * 952).toLocaleString('es-CL')}
        </p>
        <p className="mt-1 text-xs text-slate-500">Aprox. usando el USD/CLP de abajo</p>
      </div>
    </div>
  );
}
