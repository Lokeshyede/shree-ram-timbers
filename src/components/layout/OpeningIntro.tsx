import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface OpeningIntroProps {
  onComplete: () => void;
}

export function OpeningIntro({ onComplete }: OpeningIntroProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, onComplete]);

  const handleSkip = () => {
    setVisible(false);
  };

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="opening-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 text-center"
        >
          {/* Assembling Interlocking Timber Block Emblem */}
          <div className="relative mb-8 flex items-center justify-center gap-2">
            <motion.div
              initial={{ x: -48, opacity: 0, rotate: -18 }}
              animate={{ x: 0, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="h-12 w-3.5 rounded-xs border border-[#a67c52]/40 bg-gradient-to-b from-[#c8a074] to-[#875c36] shadow-md"
            />
            <motion.div
              initial={{ y: -42, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="h-12 w-10 rounded-xs border border-[#54351f]/30 bg-gradient-to-br from-[#a67c52] via-[#7a502d] to-[#54351f] shadow-lg flex items-center justify-center"
            >
              <span className="font-display text-lg font-semibold tracking-widest text-white">
                ST
              </span>
            </motion.div>
            <motion.div
              initial={{ x: 48, opacity: 0, rotate: 18 }}
              animate={{ x: 0, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="h-12 w-3.5 rounded-xs border border-[#a67c52]/40 bg-gradient-to-b from-[#d4b087] to-[#875c36] shadow-md"
            />
          </div>

          {/* Wood-grain Masked Brand Typography */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="font-display wood-mask-text text-[clamp(1.85rem,7.5vw,4.5rem)] font-semibold tracking-[0.12em] uppercase"
          >
            SHREERAM TIMBERS
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-4 font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#a67c52]"
          >
            Quality Timber. Precision Craftsmanship. Reliable Packaging.
          </motion.p>

          <button
            type="button"
            onClick={handleSkip}
            className="mt-8 sm:mt-10 min-h-[44px] rounded-full border border-[#1a1a1a]/15 bg-[#f8f7f4] px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#1a1a1a]/75 transition hover:border-[#54351f] hover:text-[#54351f] focus:outline-none focus:ring-2 focus:ring-[#a67c52] cursor-pointer"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}