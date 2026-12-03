import { useState, useEffect } from 'react';
import { CandlestickChart, Wallet, TrendingUp, Sparkles, X, ArrowRight, ArrowLeft } from 'lucide-react';

interface TourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTab: (tab: 'market' | 'simulator') => void;
}

const TOUR_STEPS = [
  {
    title: '¡Bienvenido a MyCoinGraph! 🚀',
    desc: 'Tu terminal financiero educativo. Te guiaremos paso a paso para que aprendas a usar cada herramienta y función.',
    targetTab: 'market' as const,
    icon: Sparkles,
    color: 'from-sky-500 to-emerald-500',
  },
  {
    title: '📈 Selector de Activos y Gráficos',
    desc: 'Aquí puedes elegir entre Bitcoin, Ethereum, Solana y Dólar Observado. Las gráficas se mueven en tiempo real y puedes cambiar temporalidades (1D, 7D, 1M) o activar la SMA.',
    targetTab: 'market' as const,
    icon: CandlestickChart,
    color: 'from-sky-500 to-indigo-500',
  },
  {
    title: '💱 Conversor USD / CLP',
    desc: 'Convierte al instante entre dólares y pesos chilenos utilizando la cotización oficial actualizada.',
    targetTab: 'market' as const,
    icon: TrendingUp,
    color: 'from-amber-500 to-emerald-500',
  },
  {
    title: '💼 Simulador - Saldo y P&L',
    desc: '¡Cambiamos al Simulador! Aquí manejas un capital virtual de $10,000 USD. Tu efectivo, valor de posiciones y P&L (Ganancias/Pérdidas) se calculan y mueven en vivo.',
    targetTab: 'simulator' as const,
    icon: Wallet,
    color: 'from-emerald-500 to-teal-500',
  },
  {
    title: '🛒 Panel de Operaciones (Comprar / Vender)',
    desc: 'Elige el activo, ingresa el monto en USD y ejecuta órdenes de compra o venta al precio de mercado en tiempo real. Abajo verás tus posiciones abiertas e historial.',
    targetTab: 'simulator' as const,
    icon: Wallet,
    color: 'from-sky-600 to-emerald-600',
  },
];

export default function TourModal({ isOpen, onClose, onSwitchTab }: TourModalProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isOpen) {
      onSwitchTab(TOUR_STEPS[step].targetTab);
    }
  }, [step, isOpen, onSwitchTab]);

  if (!isOpen) return null;

  const current = TOUR_STEPS[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < TOUR_STEPS.length - 1) {
      const nextStep = step + 1;
      setStep(nextStep);
      onSwitchTab(TOUR_STEPS[nextStep].targetTab);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      const prevStep = step - 1;
      setStep(prevStep);
      onSwitchTab(TOUR_STEPS[prevStep].targetTab);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-2xl border border-sky-500/40 bg-slate-900 p-6 shadow-[0_0_30px_rgba(14,165,233,0.2)]">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Cerrar tutorial"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${current.color} shadow-lg`}>
            <Icon className="h-6 w-6 text-white" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Paso {step + 1} de {TOUR_STEPS.length}
              </span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-400 uppercase">
                Modo {current.targetTab === 'market' ? 'Mercado' : 'Simulador'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white">{current.title}</h2>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300 min-h-[72px]">
          {current.desc}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
          <div className="flex gap-1.5">
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === step ? 'w-6 bg-sky-500' : 'w-2 bg-slate-700'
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
              className="flex items-center gap-1 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-sky-500"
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