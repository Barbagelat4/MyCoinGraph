import { useState, useEffect } from 'react';
import { CandlestickChart, Wallet, HelpCircle } from 'lucide-react';
import MarketView from '@/components/MarketView';
import SimulatorView from '@/components/SimulatorView';
import TourModal from '@/components/TourModal';

type Tab = 'market' | 'simulator';

const TOUR_SEEN_KEY = 'mycoingraph_tour_seen_v1';

export default function App() {
  const [tab, setTab] = useState<Tab>('market');
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(TOUR_SEEN_KEY);
      if (!seen) {
        setShowTour(true);
      }
    } catch {
      setShowTour(true);
    }
  }, []);

  const handleCloseTour = () => {
    setShowTour(false);
    try {
      localStorage.setItem(TOUR_SEEN_KEY, 'true');
    } catch {}
  };

  const tabs: { id: Tab; label: string; icon: typeof CandlestickChart }[] = [
    { id: 'market', label: 'Mercado y Análisis', icon: CandlestickChart },
    { id: 'simulator', label: 'Simulador', icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-600 to-emerald-500 shadow-[0_0_25px_rgba(14,165,233,0.35)] ring-1 ring-white/20">
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
              </span>
              <CandlestickChart className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">MyCoinGraph</h1>
                <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                  v2.0 Pro
                </span>
              </div>
              <p className="text-xs font-medium text-slate-400">Terminal financiero & Top 25 Crypto</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <nav className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1.5">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    tab === id
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </nav>

            <button
              onClick={() => setShowTour(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              title="Guía interactiva"
            >
              <HelpCircle className="h-4 w-4 text-sky-400" />
              <span className="hidden sm:inline">Tutorial</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {tab === 'market' ? <MarketView /> : <SimulatorView />}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <p className="text-center text-xs text-slate-600">
          MyCoinGraph es una herramienta educativa. Nada aquí constituye asesoría financiera.
        </p>
      </footer>

      <TourModal isOpen={showTour} onClose={handleCloseTour} />
    </div>
  );
}
