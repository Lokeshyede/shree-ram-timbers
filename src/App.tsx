import { lazy, Suspense, useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { GlobalCanvas } from './experience/GlobalCanvas';
import { Navbar } from './components/navigation/Navbar';
import { OpeningIntro } from './components/layout/OpeningIntro';

const HomePage = lazy(() => import('./pages/HomePage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));

function AppShell() {
  const location = useLocation();
  const [introDone, setIntroDone] = useState(false);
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
