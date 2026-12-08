import { useEffect, useState } from 'react';
import { getViewportInfo, type LayoutMode, type ViewportTier } from '../config/responsiveLayout';

export interface AdaptiveQualityConfig {
  tier: ViewportTier;
  layoutMode: LayoutMode;
  width: number;
  height: number;
  aspect: number;
  isPortrait: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isLowPower: boolean;
  fov: number;
  explodeSpreadScale: number;
  dpr: [number, number];
  shadowMapSize: number;
  particleCount: number;
  textureResolution: number;
  enableShadows: boolean;
}

export function useAdaptiveQuality(): AdaptiveQualityConfig {
  const [state, setState] = useState<AdaptiveQualityConfig>(() => computeQuality());

  useEffect(() => {
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setState(computeQuality()), 80);
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return state;
}

function computeQuality(): AdaptiveQualityConfig {
  const vp = getViewportInfo();
  const cores = typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 4) : 4;
  const isLowPower = cores <= 2;

  if (vp.isMobile) {
    return {
      ...vp,
      isLowPower,
      dpr: vp.width <= 375 ? [1, 1.35] : [1, 1.5],
      shadowMapSize: isLowPower ? 512 : 768,
      particleCount: isLowPower ? 28 : 48,
      textureResolution: isLowPower ? 256 : 384,
      enableShadows: !isLowPower,
    };
  }

  if (vp.isTablet) {
    return {
      ...vp,
      isLowPower,
      dpr: [1, 1.75],
      shadowMapSize: isLowPower ? 768 : 1024,
      particleCount: isLowPower ? 60 : 96,
      textureResolution: 512,
      enableShadows: true,
    };
  }

  return {
    ...vp,
    isLowPower,
    dpr: vp.width >= 1920 ? [1, 2] : [1, 1.85],
    shadowMapSize: isLowPower ? 1024 : 2048,
    particleCount: isLowPower ? 80 : 165,
    textureResolution: 512,
    enableShadows: true,
  };
}
