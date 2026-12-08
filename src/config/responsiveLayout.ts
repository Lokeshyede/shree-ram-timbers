import { useEffect, useState } from 'react';

export type ViewportTier =
  | 'small-mobile'
  | 'mobile'
  | 'large-mobile'
  | 'tablet'
  | 'laptop'
  | 'desktop'
  | 'large-desktop';

export type LayoutMode =
  | 'mobile-portrait'
  | 'landscape-compact'
  | 'desktop-split';

export interface ResponsiveViewportInfo {
  width: number;
  height: number;
  aspect: number;
  isPortrait: boolean;
  tier: ViewportTier;
  layoutMode: LayoutMode;
  isMobile: boolean;
  isTablet: boolean;
  fov: number;
  explodeSpreadScale: number;
}

export function getViewportInfo(w?: number, h?: number): ResponsiveViewportInfo {
  const width =
    w ?? (typeof window !== 'undefined' ? window.innerWidth : 1440);
  const height =
    h ?? (typeof window !== 'undefined' ? window.innerHeight : 900);
  const safeH = Math.max(1, height);
  const aspect = width / safeH;
  const isPortrait = aspect < 1.05;

  let tier: ViewportTier = 'desktop';
  if (width <= 375) tier = 'small-mobile';
  else if (width <= 430) tier = 'mobile';
  else if (width <= 767) tier = 'large-mobile';
  else if (width <= 1023) tier = 'tablet';
  else if (width <= 1439) tier = 'laptop';
  else if (width <= 1919) tier = 'desktop';
  else tier = 'large-desktop';

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  // Compact landscape mode catches phones & short windows in landscape (e.g. 812x375, 667x375)
  let layoutMode: LayoutMode = 'desktop-split';
  if (height < 540 && width >= 520 && aspect >= 1.15) {
    layoutMode = 'landscape-compact';
  } else if (width < 1024 || isPortrait) {
    layoutMode = 'mobile-portrait';
  }

  // Adaptive vertical FOV keeps perspective natural on portrait screens without excessive edge distortion
  let fov = 42;
  if (aspect < 0.58) fov = 56;
  else if (aspect < 0.8) fov = 52;
  else if (aspect < 1.1) fov = 48;
  else if (aspect > 1.95) fov = 40;

  // Compact exploded-view spacing on narrow viewports so separated components never clip horizontally
  const explodeSpreadScale =
    width <= 375 ? 0.72 : width <= 640 ? 0.78 : width < 1024 ? 0.88 : 1.0;

  return {
    width,
    height: safeH,
    aspect,
    isPortrait,
    tier,
    layoutMode,
    isMobile,
    isTablet,
    fov,
    explodeSpreadScale,
  };
}

export function useViewportLayout(): ResponsiveViewportInfo {
  const [info, setInfo] = useState<ResponsiveViewportInfo>(() => getViewportInfo());

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setInfo((prev) => {
          const next = getViewportInfo();
          if (
            prev.width === next.width &&
            prev.height === next.height &&
            prev.layoutMode === next.layoutMode
          ) {
            return prev;
          }
          return next;
        });
      });
    };

    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return info;
}
