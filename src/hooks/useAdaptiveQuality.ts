import { useEffect, useState } from 'react';

export interface AdaptiveQualityConfig {
  isMobile: boolean;
  isLowPower: boolean;
  dpr: [number, number];
  shadowMapSize: number;
  particleCount: number;
  textureResolution: number;
  enableShadows: boolean;
}

export function useAdaptiveQuality(): AdaptiveQualityConfig {
  const [state, setState] = useState<AdaptiveQualityConfig>(() => computeQuality());

  useEffect(() => {
    const onResize = () => setState(computeQuality());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return state;
}

function computeQuality(): AdaptiveQualityConfig {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isLowPower: false,
      dpr: [1, 2],
      shadowMapSize: 1024,
      particleCount: 180,
      textureResolution: 512,
      enableShadows: true,
    };
  }

  const isMobile = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 4;
  const isLowPower = cores <= 2;

  if (isMobile) {
    return {
      isMobile: true,
      isLowPower,
      dpr: [1, 1.5],
      shadowMapSize: 512,
      particleCount: 55,
      textureResolution: 256,
      enableShadows: !isLowPower,
    };
  }

  return {
    isMobile: false,
    isLowPower,
    dpr: [1, 2],
    shadowMapSize: isLowPower ? 1024 : 2048,
    particleCount: isLowPower ? 90 : 180,
    textureResolution: 512,
    enableShadows: true,
  };
}
