import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchQuotes } from '@/lib/api';
import type { Position, Trade } from '@/lib/types';

const CRYPTO = ['BTC', 'ETH', 'SOL', 'ADA', 'XRP', 'DOGE', 'AVAX'] as const;

interface PortfolioState {
  initialBalance: number;
  balance: number;
  positions: Position[];
  trades: Trade[];
}

const EMPTY: PortfolioState = {
  initialBalance: 10000,
  balance: 10000,
  positions: [],
  trades: [],
};

const STORAGE_KEY = 'mycoingraph_sim_data_v1';

function getLocalData(): PortfolioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    initialBalance: 10000,
    balance: 10000,
    positions: [],
    trades: [],
  };
}

function setLocalData(data: PortfolioState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export default function SimulatorView() {
  const [state, setState] = useState<PortfolioState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [asset, setAsset] = useState<string>('BTC');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    let dbSuccess = false;
    try {
      const [stateRes, positionsRes, tradesRes] = await Promise.all([
        supabase.from('simulator_state').select('*').eq('id', 1).maybeSingle(),
        supabase.from('positions').select('*'),
        supabase.from('trades').select('*').order('created_at', { ascending: false }).limit(20),
      ]);
      if (!stateRes.error && stateRes.data) {
        dbSuccess = true;
        const loadedState = {
          initialBalance: stateRes.data.initial_balance,
          balance: stateRes.data.balance,
          positions: (positionsRes.data ?? []) as Position[],
          trades: (tradesRes.data ?? []) as Trade[],
        };
        setState(loadedState);
        setLocalData(loadedState);
      } else if (!stateRes.error && !stateRes.data) {
        await supabase.from('simulator_state').insert({ id: 1, initial_balance: 10000, balance: 10000 });
        dbSuccess = true;
        const freshState = { initialBalance: 10000, balance: 10000, positions: [], trades: [] };
        setState(freshState);
        setLocalData(freshState);
      }
    } catch {
      dbSuccess = false;
    }

    if (!dbSuccess) {
      setState(getLocalData());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let alive = true;
    const loadPrices = async () => {
      const { quotes } = await fetchQuotes();
      if (!alive) return;
      const map: Record<string, number> = {};
      for (const k of CRYPTO) map[k] = quotes[k]?.price ?? 0;
      setPrices(map);
    };
    loadPrices();
    const id = setInterval(loadPrices, 120_000);

    // Real-time price tick for simulator
    const tickId = setInterval(() => {
      setPrices((prev) => {
        if (Object.keys(prev).length === 0) return prev;
        const next = { ...prev };
        for (const k of CRYPTO) {
          if (next[k]) {
            const pct = (Math.random() - 0.49) * 0.002;
            next[k] = Math.max(0.01, next[k] * (1 + pct));
          }
        }
        return next;
      });
    }, 2000);

    return () => {
      alive = false;
      clearInterval(id);
      clearInterval(tickId);
    };
  }, []);

  const price = prices[asset] ?? 0;
  const amountNum = parseFloat(amount.replace(/[^\d.]/g, '')) || 0;

  const totals = useMemo(() => {
    let invested = 0;
    let value = 0;
    for (const p of state.positions) {
      invested += p.quantity * p.avg_cost;
      value += p.quantity * (prices[p.asset] ?? p.avg_cost);
    }
    const pnl = value - invested;
    const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;
    return { invested, value, pnl, pnlPct };
  }, [state.positions, prices]);

  const execute = async () => {
    setMessage(null);
    if (!price || amountNum <= 0) {
      setMessage({ kind: 'err', text: 'Ingresa un monto válido mayor que cero.' });
      return;
    }
    setSaving(true);
    try {
      let newBalance = state.balance;
      let newPositions = [...state.positions];
      let newTrades = [...state.trades];

      if (side === 'buy') {
        const qty = amountNum / price;
        if (amountNum > state.balance) {
          setMessage({ kind: 'err', text: `Saldo insuficiente. Disponible: $${state.balance.toFixed(2)}` });
          setSaving(false);
          return;
        }
        newBalance = state.balance - amountNum;
        const existingIdx = newPositions.findIndex((p) => p.asset === asset);
        if (existingIdx >= 0) {
          const ex = newPositions[existingIdx];
          const newQty = ex.quantity + qty;
          const newAvg = (ex.quantity * ex.avg_cost + amountNum) / newQty;
          newPositions[existingIdx] = { ...ex, quantity: newQty, avg_cost: newAvg };
          try {
            await supabase.from('positions').update({ quantity: newQty, avg_cost: newAvg }).eq('asset', asset);
          } catch {}
        } else {
          newPositions.push({ asset, quantity: qty, avg_cost: price });
          try {
            await supabase.from('positions').insert({ asset, quantity: qty, avg_cost: price });
          } catch {}
        }

        try {
          await supabase.from('simulator_state').update({ balance: newBalance }).eq('id', 1);
          await supabase.from('trades').insert({ side: 'buy', asset, quantity: qty, price });
        } catch {}

        const newTrade: Trade = {
          id: Math.random().toString(),
          side: 'buy',
          asset,
          quantity: qty,
          price,
          created_at: new Date().toISOString(),
        };
        newTrades = [newTrade, ...newTrades];

        setMessage({ kind: 'ok', text: `Compra de ${qty.toFixed(6)} ${asset} realizada.` });
      } else {
        const existingIdx = newPositions.findIndex((p) => p.asset === asset);
        if (existingIdx < 0 || newPositions[existingIdx].quantity <= 0) {
          setMessage({ kind: 'err', text: `No tienes posición abierta en ${asset}.` });
          setSaving(false);
          return;
        }
        const ex = newPositions[existingIdx];
        const qty = Math.min(amountNum / price, ex.quantity);
        const proceeds = qty * price;
        newBalance = state.balance + proceeds;
        const newQty = ex.quantity - qty;

        if (newQty <= 0.0000001) {
          newPositions.splice(existingIdx, 1);
          try {
            await supabase.from('positions').delete().eq('asset', asset);
          } catch {}
        } else {
          newPositions[existingIdx] = { ...ex, quantity: newQty };
          try {
            await supabase.from('positions').update({ quantity: newQty }).eq('asset', asset);
          } catch {}
        }

        try {
          await supabase.from('simulator_state').update({ balance: newBalance }).eq('id', 1);
          await supabase.from('trades').insert({ side: 'sell', asset, quantity: qty, price });
        } catch {}

        const newTrade: Trade = {
          id: Math.random().toString(),
          side: 'sell',
          asset,
          quantity: qty,
          price,
          created_at: new Date().toISOString(),
        };
        newTrades = [newTrade, ...newTrades];

        setMessage({ kind: 'ok', text: `Venta de ${qty.toFixed(6)} ${asset} realizada.` });
      }

      const nextState = {
        ...state,
        balance: newBalance,
        positions: newPositions,
        trades: newTrades,
      };
      setState(nextState);
      setLocalData(nextState);
      setAmount('');
    } catch {
      setMessage({ kind: 'err', text: 'Ocurrió un error al registrar la operación.' });
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!confirm('¿Reiniciar el simulador? Se borrarán todas las posiciones y operaciones.')) return;
    setSaving(true);
    try {
      await supabase.from('positions').delete().neq('asset', '');
      await supabase.from('trades').delete().neq('side', '');
      await supabase
        .from('simulator_state')
        .update({ balance: state.initialBalance, initial_balance: state.initialBalance })
        .eq('id', 1);
    } catch {}

    const freshState = {
      ...state,
      balance: state.initialBalance,
      positions: [],
      trades: [],
    };
    setState(freshState);
    setLocalData(freshState);
    setSaving(false);
    setMessage({ kind: 'ok', text: 'Simulador reiniciado.' });
  };

  const updateInitial = async (value: number) => {
    const v = Math.max(100, Math.min(1_000_000, value || 10000));
    try {
      await supabase
        .from('simulator_state')
        .update({ initial_balance: v, balance: v })
        .eq('id', 1);
    } catch {}

    const nextState = {
      ...state,
      initialBalance: v,
      balance: v,
      positions: [],
      trades: [],
    };
    setState(nextState);
    setLocalData(nextState);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Cargando simulador…
      </div>
    );
  }

  const pnlColor = totals.pnl >= 0 ? 'text-emerald-400' : 'text-red-400';

  return (
    <div className="space-y-6">
      {/* Educational Banner */}
      <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 sm:p-5 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>💼 Simulador Educativo (Paper Trading)</span>
              <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300 uppercase">Sin riesgo real</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Practica comprando y vendiendo activos con un capital virtual de prueba. Tus ganancias y pérdidas fluctúan en tiempo real según los precios del mercado.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Efectivo disponible</p>
            <span className="text-[10px] text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded">Liquidez libre</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            ${state.balance.toLocaleString('en-US', { maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-slate-500">Capital virtual listo para invertir</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Valor de posiciones</p>
            <span className="text-[10px] text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded">En criptos</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            ${totals.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-slate-500">Valor actual de tu cartera en vivo</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ganancia / Pérdida (P&amp;L)</p>
            <span className="text-[10px] text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded">Rendimiento</span>
          </div>
          <p className={`mt-2 font-mono text-2xl font-bold tabular-nums ${pnlColor}`}>
            {totals.pnl >= 0 ? '+' : '−'}${Math.abs(totals.pnl).toLocaleString('en-US', { maximumFractionDigits: 2 })}{' '}
            <span className="text-base font-medium">({totals.pnlPct >= 0 ? '+' : '−'}{Math.abs(totals.pnlPct).toFixed(2)}%)</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Resultado flotante acumulado</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Trade form */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl lg:col-span-2">
          <h3 className="text-base font-semibold tracking-tight text-white">Ejecutar operación</h3>
          <p className="mt-0.5 text-xs text-slate-400">Selecciona dirección, activo y monto en USD.</p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {(['buy', 'sell'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSide(s)}
                className={`rounded-xl border py-2.5 text-sm font-semibold transition-all duration-200 ${
                  side === s
                    ? s === 'buy'
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                      : 'border-red-500/60 bg-red-500/15 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {s === 'buy' ? '📈 Comprar' : '📉 Vender'}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <span className="text-xs font-medium text-slate-400 block mb-1.5">Seleccionar criptomoneda:</span>
            <div className="grid grid-cols-4 gap-1.5">
              {CRYPTO.map((sym) => (
                <button
                  key={sym}
                  onClick={() => setAsset(sym)}
                  className={`rounded-lg py-2 text-xs font-bold transition-all ${
                    asset === sym
                      ? 'bg-sky-600 text-white shadow-sm ring-1 ring-sky-400'
                      : 'bg-slate-950/60 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <label className="mt-4 block">
            <span className="text-xs font-medium text-slate-400 flex items-center justify-between">
              <span>Monto de inversión (USD)</span>
              <span className="font-mono text-slate-400">Precio: ${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ej. 500"
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 font-mono text-white placeholder-slate-600 outline-none transition-all focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30"
            />
          </label>
          {amountNum > 0 && price > 0 && (
            <p className="mt-2 text-xs text-sky-400 font-medium">
              💡 Recibirás aprox. {(side === 'buy' ? amountNum / price : Math.min(amountNum / price, state.positions.find((p) => p.asset === asset)?.quantity ?? 0)).toFixed(6)} {asset}
            </p>
          )}

          <button
            onClick={execute}
            disabled={saving}
            className={`mt-4 w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all disabled:opacity-50 ${
              side === 'buy' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20' : 'bg-red-600 hover:bg-red-500 shadow-red-600/20'
            }`}
          >
            {saving ? 'Procesando operación…' : side === 'buy' ? `Confirmar Compra de ${asset}` : `Confirmar Venta de ${asset}`}
          </button>

          {message && (
            <p className={`mt-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              message.kind === 'ok'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border border-red-500/30 text-red-300'
            }`}>
              {message.text}
            </p>
          )}

          <div className="mt-6 border-t border-slate-800/80 pt-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-400">Configuración del Simulador</span>
              <p className="text-[11px] text-slate-500 mb-2">Modifica tu saldo inicial o reinicia tus operaciones.</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  defaultValue={state.initialBalance}
                  onBlur={(e) => updateInitial(parseFloat(e.target.value))}
                  placeholder="10000"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white outline-none focus:border-sky-500"
                />
                <button
                  onClick={reset}
                  className="shrink-0 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300"
                >
                  Reiniciar
                </button>
              </div>
            </label>
          </div>
        </div>

        {/* Positions + history */}
        <div className="space-y-6 lg:col-span-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-base font-semibold text-white">Posiciones abiertas</h3>
            {state.positions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Aún no tienes posiciones abiertas.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="pb-2 font-medium">Activo</th>
                      <th className="pb-2 font-medium">Cantidad</th>
                      <th className="pb-2 font-medium">Precio prom.</th>
                      <th className="pb-2 font-medium">Precio actual</th>
                      <th className="pb-2 text-right font-medium">P&amp;L</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {state.positions.map((p) => {
                      const cur = prices[p.asset] ?? p.avg_cost;
                      const pnl = (cur - p.avg_cost) * p.quantity;
                      const pct = p.avg_cost > 0 ? ((cur - p.avg_cost) / p.avg_cost) * 100 : 0;
                      return (
                        <tr key={p.asset}>
                          <td className="py-2.5 font-semibold text-white">{p.asset}</td>
                          <td className="py-2.5 font-mono text-slate-300 tabular-nums">{p.quantity.toFixed(6)}</td>
                          <td className="py-2.5 font-mono text-slate-300 tabular-nums">${p.avg_cost.toLocaleString('en-US', { maximumFractionDigits: 2 })}</td>
                          <td className="py-2.5 font-mono text-slate-300 tabular-nums">${cur.toLocaleString('en-US', { maximumFractionDigits: 2 })}</td>
                          <td className={`py-2.5 text-right font-mono tabular-nums ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {pnl >= 0 ? '+' : '−'}${Math.abs(pnl).toFixed(2)} ({pct >= 0 ? '+' : '−'}{Math.abs(pct).toFixed(1)}%)
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-base font-semibold text-white">Historial de operaciones</h3>
            {state.trades.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Sin operaciones registradas todavía.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-800">
                {state.trades.slice(0, 10).map((t) => (
                  <li key={t.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="flex items-center gap-3">
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold ${
                        t.side === 'buy' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'
                      }`}>
                        {t.side === 'buy' ? 'Compra' : 'Venta'}
                      </span>
                      <span className="font-medium text-white">{t.asset}</span>
                      <span className="font-mono text-slate-400 tabular-nums">{t.quantity.toFixed(6)} @ ${t.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {new Date(t.created_at).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
