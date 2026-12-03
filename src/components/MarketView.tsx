import { useEffect, useMemo, useState } from 'react';
import PriceChart from './PriceChart';
import StatCards from './StatCards';
import { ASSETS, ASSET_INFO } from '@/lib/market';
import { fetchQuotes, fetchSeries } from '@/lib/api';
import { opportunitySignal, rsi } from '@/lib/indicators';
import type { AssetQuote, Timeframe } from '@/lib/types';

const TIMEFRAMES: Timeframe[] = ['1D', '7D', '1M'];

export default function MarketView() {
  const [selected, setSelected] = useState<string>('BTC');
  const [timeframe, setTimeframe] = useState<Timeframe>('7D');
  const [showSma, setShowSma] = useState(true);
  const [quotes, setQuotes] = useState<Record<string, AssetQuote>>({});
  const [candles, setCandles] = useState<{ time: number; price: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Initial quotes load + periodic refresh & real-time tick
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { quotes: fetchedQuotes, isDemo: demoFlag } = await fetchQuotes();
      if (!alive) return;
      setQuotes(fetchedQuotes);
      setIsDemo(demoFlag);
    };
    load();
    const id = setInterval(load, 120_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  // Real-time price simulation tick every 2 seconds to make charts and prices move live
  useEffect(() => {
    const id = setInterval(() => {
      setQuotes((prev) => {
        if (Object.keys(prev).length === 0) return prev;
        const next = { ...prev };
        for (const sym of Object.keys(next)) {
          const q = next[sym];
          if (!q) continue;
          const pct = (Math.random() - 0.49) * 0.0025;
          const newPrice = Math.max(0.01, q.price * (1 + pct));
          const newChange = q.change24h + pct * 5;
          next[sym] = {
            ...q,
            price: newPrice,
            change24h: newChange,
          };
        }
        return next;
      });

      setCandles((prevCandles) => {
        if (prevCandles.length === 0) return prevCandles;
        const last = prevCandles[prevCandles.length - 1];
        const pct = (Math.random() - 0.49) * 0.002;
        const newPrice = Math.max(0.01, last.price * (1 + pct));
        const updated = [...prevCandles];
        updated[updated.length - 1] = { ...last, price: newPrice };
        return updated;
      });
    }, 2000);

    return () => clearInterval(id);
  }, []);

  // Series load whenever asset or timeframe changes
  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchSeries(selected, timeframe).then(({ candles, isDemo }) => {
      if (!alive) return;
      setCandles(candles);
      setIsDemo((d) => d || isDemo);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [selected, timeframe]);

  const info = ASSET_INFO[selected as keyof typeof ASSET_INFO];
  const quote = quotes[selected];
  const price = quote?.price ?? 0;
  const change24h = quote?.change24h ?? 0;
  const rsiValue = useMemo(() => rsi(candles, 14), [candles]);
  const signal = useMemo(() => opportunitySignal(rsiValue, candles), [rsiValue, candles]);

  // USD/CLP converter state
  const [clpValue, setClpValue] = useState('');
  const [usdValue, setUsdValue] = useState('');
  const usdClp = quotes['USD/CLP']?.price || 952;

  const clpToUsd = (v: string) => {
    const n = parseFloat(v.replace(/[^\d.]/g, ''));
    if (!isFinite(n)) return '';
    setUsdValue((n / usdClp).toFixed(2));
    setClpValue(v);
  };
  const usdToClp = (v: string) => {
    const n = parseFloat(v.replace(/[^\d.]/g, ''));
    if (!isFinite(n)) return '';
    setClpValue(Math.round(n * usdClp).toLocaleString('es-CL'));
    setUsdValue(v);
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [showAllAssets, setShowAllAssets] = useState(false);

  const filteredAssets = useMemo(() => {
    if (!searchQuery.trim()) return ASSETS;
    const q = searchQuery.toLowerCase();
    return ASSETS.filter((sym) => {
      const info = ASSET_INFO[sym];
      return sym.toLowerCase().includes(q) || info.name.toLowerCase().includes(q);
    });
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Search & Collapsible Asset Selector */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-xl shadow-lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="🔍 Buscar entre más de 35 criptomonedas y divisas (ej. BTC, ETH, USDT, SHIB...)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAllAssets(true);
              }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 transition-all focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </div>
          <button
            onClick={() => setShowAllAssets((prev) => !prev)}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-700"
          >
            {showAllAssets ? 'Ocultar listado ▲' : `Ver catálogo (${ASSETS.length}) ▼`}
          </button>
        </div>

        {/* Collapsible / Searchable Grid */}
        {(showAllAssets || searchQuery.trim().length > 0) && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 max-h-80 overflow-y-auto pr-1">
            {filteredAssets.map((sym) => {
              const q = quotes[sym];
              const active = selected === sym;
              const cInfo = ASSET_INFO[sym as keyof typeof ASSET_INFO];
              return (
                <button
                  key={sym}
                  onClick={() => {
                    setSelected(sym);
                    setShowAllAssets(false);
                    setSearchQuery('');
                  }}
                  className={`rounded-xl border p-3 text-left transition-all duration-200 ${
                    active
                      ? 'border-sky-500/60 bg-sky-500/15 shadow-[0_0_15px_rgba(14,165,233,0.2)]'
                      : 'border-slate-800/80 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white shadow"
                      style={{ background: cInfo.color }}
                    >
                      {sym.slice(0, 3) === 'USD' ? '$' : sym.slice(0, 2)}
                    </span>
                    <span className="text-xs font-bold text-white">{sym}</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-300 tabular-nums">
                    {q ? `$${q.price.toLocaleString('en-US', { maximumFractionDigits: q.price < 10 ? 2 : 0 })}` : '…'}
                  </p>
                  {q && (
                    <p className={`text-[10px] font-medium ${q.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {q.change24h >= 0 ? '+' : ''}
                      {q.change24h.toFixed(2)}%
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Chart card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {info?.name ?? selected}
              <span className="ml-2 text-sm font-normal text-slate-400">{selected}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {timeframe === '1D' ? 'Últimas 24 horas' : timeframe === '7D' ? 'Últimos 7 días' : 'Último mes'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border border-slate-700">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    timeframe === tf
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowSma((s) => !s)}
              className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                showSma
                  ? 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              SMA
            </button>
          </div>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Cargando gráfico…
            </div>
          ) : (
            <PriceChart candles={candles} showSma={showSma} color={info?.color ?? '#38bdf8'} />
          )}
        </div>
      </div>

      {/* Stats */}
      {quote && (
        <StatCards
          symbol={selected}
          price={price}
          change24h={change24h}
          rsiValue={rsiValue}
          signal={signal}
          isFiat={info?.isFiat ?? false}
        />
      )}

      {/* USD/CLP converter */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="text-base font-semibold text-white">Conversor USD / CLP</h3>
        <p className="text-xs text-slate-500">
          1 USD ≈ ${usdClp.toLocaleString('es-CL', { maximumFractionDigits: 2 })} CLP
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium text-slate-400">Dólares (USD)</span>
            <input
              type="text"
              inputMode="decimal"
              value={usdValue}
              onChange={(e) => usdToClp(e.target.value)}
              placeholder="100"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-white placeholder-slate-600 outline-none transition-colors focus:border-sky-500"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-400">Pesos chilenos (CLP)</span>
            <input
              type="text"
              inputMode="decimal"
              value={clpValue}
              onChange={(e) => clpToUsd(e.target.value)}
              placeholder="95.200"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-white placeholder-slate-600 outline-none transition-colors focus:border-sky-500"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
