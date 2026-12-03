import { useState } from 'react';
import { CandlestickChart, Wallet, TrendingUp, Sparkles, X, ArrowRight, ArrowLeft } from 'lucide-react';

interface TourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    title: '¡Bienvenido a MyCoinGraph! 🚀',
    desc: 'Tu terminal financiero educativo interactivo. Te guiaremos paso a paso para que aprendas a dominar cada herramienta y función.',
    icon: Sparkles,
    color: 'from-sky-500 to-emerald-500',
    badge: 'Inicio',
  },
  {
    title: '📈 Selector de Activos y Gráficos en Vivo',
    desc: 'Elige entre Bitcoin, Ethereum, Solana y Dólar Observado. Las gráficas se actualizan en tiempo real, con temporalidades (1D, 7D, 1M) y medias móviles (SMA).',
    icon: CandlestickChart,
    color: 'from-sky-500 to-indigo-500',
    badge: 'Mercado',
  },
  {
    title: '💱 Conversor Instantáneo USD / CLP',
    desc: 'Calcula al instante conversiones entre dólares y pesos chilenos con cotizaciones oficiales actualizadas y precisas.',
    icon: TrendingUp,
    color: 'from-amber-500 to-emerald-500',
    badge: 'Divisas',
  },
  {
    title: '💼 Simulador de Inversiones (Paper Trading)',
    desc: 'Maneja un capital virtual de $10,000 USD. Tu efectivo, valor total de cartera y P&L (Ganancias/Pérdidas) se calculan y mueven en tiempo real.',
    icon: Wallet,
    color: 'from-emerald-500 to-teal-500',
    badge: 'Simulador',
  },
  {
    title: '🛒 Panel de Operaciones (Compra y Venta)',
    desc: 'Selecciona activos, ingresa montos en USD y ejecuta órdenes de compra o venta al instante. Revisa tus posiciones abiertas e historial abajo.',
    icon: Wallet,
    color: 'from-sky-600 to-emerald-600',
    badge: 'Trading',
  },
];

export default function TourModal({ isOpen, onClose }: TourModalProps) {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const current = TOUR_STEPS[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < TOUR_STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-2xl border border-sky-500/40 bg-slate-900 p-6 shadow-[0_0_40px_rgba(14,165,233,0.25)]">
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <button
            onClick={onClose}
            className="text-xs font-medium text-slate-400 hover:text-white transition-colors px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800"
          >
            Omitir
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            aria-label="Cerrar tutorial"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <span className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${current.color} shadow-lg ring-4 ring-sky-500/10`}>
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 animate-ping" />
            <Icon className="h-6 w-6 text-white" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Paso {step + 1} de {TOUR_STEPS.length}
              </span>
              <span className="rounded-full bg-sky-500/10 border border-sky-500/30 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                {current.badge}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-0.5">{current.title}</h2>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 my-2">
          <p className="text-sm leading-relaxed text-slate-300">
            {current.desc}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
          {/* Interactive Step Indicator Dots */}
          <div className="flex gap-1.5 items-center">
            {TOUR_STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                aria-label={`Ir al paso ${i + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  i === step ? 'w-8 bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]' : 'w-2.5 bg-slate-700 hover:bg-slate-600'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Anterior
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition-all hover:brightness-110 active:scale-95"
            >
              {step === TOUR_STEPS.length - 1 ? '¡Comenzar!' : 'Siguiente'}
              {step < TOUR_STEPS.length - 1 && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

