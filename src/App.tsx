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
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500">
              <CandlestickChart className="h-5 w-5 text-white" />
            </span>
            <div>
              <h1 className="text-lg font-bold leading-tight text-white">MyCoinGraph</h1>
              <p className="text-xs text-slate-400">Terminal financiero educativo</p>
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

      <TourModal isOpen={showTour} onClose={handleCloseTour} onSwitchTab={setTab} />
    </div>
  );
}
