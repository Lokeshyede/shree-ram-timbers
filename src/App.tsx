import { lazy, Suspense, useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { GlobalCanvas } from './experience/GlobalCanvas';
import { Navbar } from './components/navigation/Navbar';
import { OpeningIntro } from './components/layout/OpeningIntro';
import HomePage from './pages/HomePage';

const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const LazyAssemblyDebugger = import.meta.env.DEV
  ? lazy(() =>
      import('./components/debug/AssemblyDebugger').then((m) => ({
        default: m.AssemblyDebugger,
      }))
    )
  : null;

function getRestoredReloadScrollY(): number {
  if (typeof window === 'undefined') return 0;
  if (window.scrollY > 80) return window.scrollY;
  try {
    const nav = performance.getEntriesByType?.('navigation')?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav?.type === 'reload') {
      const saved = Number(sessionStorage.getItem('shreeram_scroll_y') || '0');
      if (Number.isFinite(saved) && saved > 80) return saved;
    }
  } catch {
    // ignore
  }
  return 0;
}

function AppShell() {
  const location = useLocation();
  const [introDone, setIntroDone] = useState(
    () =>
      getRestoredReloadScrollY() > 80 ||
      Boolean((location.state as { scrollTo?: string } | null)?.scrollTo)
  );
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [quoteInterest, setQuoteInterest] = useState('');

  const isHomeRoute = location.pathname === '/';
  const pauseGlobalCanvas = !isHomeRoute || inspectorOpen;

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-white text-[#1a1a1a]">
      {isHomeRoute && !introDone && <OpeningIntro onComplete={handleIntroComplete} />}

      {/* Persistent shared WebGL canvas behind accessible HTML */}
      <GlobalCanvas paused={pauseGlobalCanvas} />

      <Navbar />

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-white font-mono-tech text-xs uppercase tracking-[0.2em] text-[#54351f]">
            Loading SHREERAM TIMBERS…
            {/* Development-only Assembly Debug Inspector (stripped in production builds) */}
      {import.meta.env.DEV && isHomeRoute && LazyAssemblyDebugger && (
        <Suspense fallback={null}>
          <LazyAssemblyDebugger />
        </Suspense>
      )}
    </div>
        }
      >
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                initialInterest={quoteInterest}
                onInspectorStateChange={setInspectorOpen}
              />
            }
          />
          <Route
            path="/products/:slug"
            element={<ProductDetailPage onRequestQuote={setQuoteInterest} />}
          />
          <Route
            path="*"
            element={
              <HomePage
                initialInterest={quoteInterest}
                onInspectorStateChange={setInspectorOpen}
              />
            }
          />
        </Routes>
      </Suspense>
      {/* Development-only Assembly Debug Inspector (stripped in production builds) */}
      {import.meta.env.DEV && isHomeRoute && LazyAssemblyDebugger && (
        <Suspense fallback={null}>
          <LazyAssemblyDebugger />
        </Suspense>
      )}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
