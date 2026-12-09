import React from 'react';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface EditorialRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** Animation variant */
  variant?: 'default' | 'word-by-word' | 'letter-by-letter' | 'slide-up' | 'fade-scale';
  /** Stagger delay for word/letter variants */
  stagger?: number;
}

// Type-safe easing arrays
const EASE_CUSTOM = [0.22, 1, 0.36, 1] as const;
const EASE_GENTLE = [0.16, 1, 0.3, 1] as const;

export function EditorialReveal({
  children,
  delay = 0,
  className = '',
  variant = 'default',
  stagger = 0.05,
}: EditorialRevealProps) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    default: {
      initial: { opacity: 0, y: 24, clipPath: 'inset(0 0 18% 0)' },
      animate: { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' },
      transition: { duration: 0.72, delay, ease: EASE_CUSTOM },
    },
    'word-by-word': {
      initial: { opacity: 0, y: 16 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.55, delay, ease: EASE_CUSTOM },
    },
    'letter-by-letter': {
      initial: { opacity: 0, y: 8, scale: 0.95 },
      animate: { opacity: 1, y: 0, scale: 1 },
      transition: { duration: 0.4, delay, ease: EASE_CUSTOM },
    },
    'slide-up': {
      initial: { opacity: 0, y: 32 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.8, delay, ease: EASE_GENTLE },
    },
    'fade-scale': {
      initial: { opacity: 0, scale: 0.92 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: 0.6, delay, ease: EASE_CUSTOM },
    },
  } as const;

  const variantConfig = variants[variant];

  if (variant === 'word-by-word' || variant === 'letter-by-letter') {
    // Split text into words or letters
    const text = typeof children === 'string' ? children : String(children);
    const splitChar = variant === 'word-by-word' ? ' ' : '';
    const parts = text.split(splitChar).filter(Boolean);
    
    return (
      <span className={className} style={{ display: 'inline-block' }}>
        {parts.map((part, index) => (
          <motion.span
            key={index}
            initial={variantConfig.initial}
            whileInView={variantConfig.animate}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              ...variantConfig.transition,
              delay: delay + index * stagger,
            }}
            style={{ 
              display: 'inline-block', 
              marginRight: variant === 'word-by-word' ? '0.25em' : 0,
              willChange: 'transform, opacity'
            }}
          >
            {part}{variant === 'word-by-word' && index < parts.length - 1 ? ' ' : ''}
          </motion.span>
        ))}
      </span>
    );
  }

  return (
    <motion.div
      initial={variantConfig.initial}
      whileInView={variantConfig.animate}
      viewport={{ once: true, amount: 0.25 }}
      transition={variantConfig.transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
