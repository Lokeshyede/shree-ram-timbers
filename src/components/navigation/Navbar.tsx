import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ArrowUpRight, Layers } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SCENE_MAP } from '../../config/sceneConfig';
import {
  scrollToScene,
  subscribeProgressBar,
} from '../../animations/scrollController';
import { useScrollUI } from '../../hooks/useScrollProgress';
import { MagneticButton } from '../motion/MagneticButton';
import type { SceneId } from '../../types';

const NAV_LINKS: { label: string; id: SceneId }[] = [
  { label: 'Story', id: 'about' },
  { label: 'Timber', id: 'collection' },
  { label: 'Packaging', id: 'packaging-box' },
  { label: 'Showroom', id: 'showroom' },
  { label: 'Catalogue', id: 'catalogue' },
  { label: 'Gallery', id: 'gallery' },
  { label: 'Contact', id: 'contact' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const { activeScene } = useScrollUI();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    return subscribeProgressBar((progress) => {
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
      }
    });
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNav = (id: SceneId) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: id } });
    } else {
      scrollToScene(id);
    }
  };

  const currentMeta = SCENE_MAP[activeScene];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3">
        <div className="pointer-events-auto relative flex items-center justify-between gap-2 rounded-full border border-[#1a1a1a]/10 bg-white/90 px-3.5 py-2 sm:px-6 sm:py-2.5 backdrop-blur-md shadow-[0_8px_30px_rgba(26,26,26,0.06)]">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => handleNav('hero')}
            className="flex shrink-0 items-center gap-2 sm:gap-3 group focus:outline-none"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#a67c52]/40 bg-[#f8f7f4] font-display text-xs sm:text-sm font-semibold text-[#54351f] transition group-hover:border-[#54351f]">
              ST
            </span>
            <div className="shrink-0 leading-tight">
              <span className="block whitespace-nowrap font-display text-[13px] sm:text-[15px] font-semibold tracking-[0.1em] sm:tracking-[0.14em] text-[#1a1a1a]">
                SHREERAM TIMBERS
              </span>
              {location.pathname === '/' && currentMeta && (
                <span className="hidden sm:block whitespace-nowrap font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#a67c52]">
                  {currentMeta.indexLabel} · {currentMeta.navLabel}
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === '/' && activeScene === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`whitespace-nowrap text-[11px] xl:text-xs tracking-[0.11em] xl:tracking-[0.13em] uppercase transition cursor-pointer ${
                    isActive
                      ? 'text-[#54351f] font-semibold'
                      : 'text-[#1a1a1a]/70 hover:text-[#1a1a1a]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => handleNav('catalogue')}
              className="hidden xl:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-[#1a1a1a]/14 bg-[#f8f7f4] px-3.5 py-1.5 text-[11px] tracking-[0.11em] uppercase text-[#1a1a1a]/85 transition hover:border-[#a67c52] hover:text-[#54351f] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-[#a67c52]" />
              Browse Products
            </button>

            <MagneticButton
              onClick={() => handleNav('contact')}
              className="hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[#54351f] px-4 py-1.5 text-xs font-medium tracking-[0.1em] uppercase text-white transition hover:bg-[#3f2716] shadow-sm"
            >
              Get a Quote
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#1a1a1a]/15 bg-[#f8f7f4] text-[#1a1a1a] cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* Scroll Progress Hairline */}
          <div className="pointer-events-none absolute bottom-0 left-6 right-6 h-[2px] overflow-hidden rounded-full bg-[#1a1a1a]/8">
            <div
              ref={progressRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#a67c52] via-[#54351f] to-[#a67c52]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto mx-4 mt-2 rounded-2xl border border-[#1a1a1a]/10 bg-white/96 p-5 backdrop-blur-xl lg:hidden shadow-xl"
          >
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_LINKS.map((item) => {
                const isActive = location.pathname === '/' && activeScene === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-xs uppercase tracking-[0.14em] transition cursor-pointer ${
                      isActive
                        ? 'border-[#54351f] bg-[#54351f] text-white font-semibold'
                        : 'border-[#1a1a1a]/8 bg-[#f8f7f4] text-[#1a1a1a] hover:border-[#a67c52]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#54351f] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
            >
              Get a Quote
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}