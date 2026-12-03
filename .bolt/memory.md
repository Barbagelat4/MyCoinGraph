# Project memory

## Product intent & audience

- **MyCoinGraph**: educational financial terminal for Chilean students and crypto beginners.
- Two main views: "Mercado y Análisis" (asset selection, price chart, indicators, USD/CLP converter) and "Simulador" (paper trading with virtual balance).
- Prices auto-refresh every ~2 min; on API failure/latency, fall back to realistic sample data with a discreet "demostración educativa" notice — app must always render without errors.
- No real money, no financial advice; educational positioning.

## Brand personality & voice

- Spanish (Chile) UI copy; short, simple, beginner-friendly language.
- Indicator readings phrased plainly: "Zona baja / Posible rebote", "Equilibrado", "Zona alta"; traffic-light opportunity signal (verde/amarillo/rojo).

## Visual design & UX direction

- Elegant dark mode, high legibility, comfortable spacing, clear buttons, minimal on-screen density.
- Tab-based navigation (two tabs), clean card layout for price/indicator data.
- Price chart built with custom SVG; interactive with 1D/7D/1M timeframes and SMA toggle.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript, Tailwind, lucide-react icons, `@/` path alias (per `.bolt/prompt`; not restated here).
- Simulator state persisted to a database (migration applied); virtual balance default $10,000 USD, configurable/resettable.
- External price APIs are the primary source; demo data is the fallback layer (module separated from fetching logic).
- Logic modules: types, sample data, indicators (RSI-14, SMA) kept separate from components.
- Page title set to app name; App.tsx handles tab navigation and dark theme.

## Open questions & assumptions

- Which external price API(s) are used is not fixed long-term; fallback must remain robust.
- Assumed persistence via the platform's built-in database (env vars reviewed for client access).
- RSI(14) thresholds for the traffic-light zones are initial approximations; may need tuning based on user feedback.