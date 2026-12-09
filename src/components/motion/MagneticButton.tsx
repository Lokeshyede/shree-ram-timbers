import React, { useRef, useState } from 'react';
import { motion, animate } from 'motion/react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.2,
  onClick,
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const reduced = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [ripple, setRipple] = useState<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduced || window.innerWidth < 768 || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    
    if (btnRef.current) {
      btnRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    }
  };

  const handleMouseLeave = () => {
    if (!btnRef.current) return;
    // Spring back to center
    animate(
      btnRef.current,
      { x: 0, y: 0 },
      { type: 'spring', stiffness: 400, damping: 25 }
    );
    setHovered(false);
  };

  const handleMouseEnter = () => {
    setHovered(true);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduced || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setRipple({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseUp = () => {
    setRipple(prev => ({ ...prev, active: false }));
  };

  return (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      className={`relative overflow-hidden cursor-pointer ${className}`}
      {...rest}
    >
      {/* Ripple effect */}
      {ripple.active && (
        <motion.span
          initial={{ scale: 0, opacity: 0.4 }}
          animate={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: ripple.x,
            top: ripple.y,
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: 'currentColor',
            transformOrigin: 'center',
            pointerEvents: 'none',
          }}
        />
      )}
      
      {/* Subtle glow on hover */}
      {hovered && !reduced && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'absolute',
            inset: '-2px',
            borderRadius: 'inherit',
            background: 'linear-gradient(135deg, rgba(166,124,82,0.3), transparent)',
            pointerEvents: 'none',
            zIndex: -1,
            filter: 'blur(8px)',
          }}
        />
      )}
      
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </button>
  );
}
