import { motion } from 'motion/react';

export function SectionDivider({ label }: { label?: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 pointer-events-none">
      <div className="flex items-center gap-4">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-px flex-1 origin-left bg-gradient-to-r from-transparent via-[#a67c52]/40 to-[#1a1a1a]/15"
        />
        {label && (
          <span className="font-mono-tech text-[10px] tracking-[0.26em] uppercase text-[#a67c52]">
            {label}
          </span>
        )}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-px flex-1 origin-right bg-gradient-to-l from-transparent via-[#a67c52]/40 to-[#1a1a1a]/15"
        />
      </div>
    </div>
  );
}
