import { Component, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneManager } from './SceneManager';
import { setWebglAvailability, timelineState } from '../animations/scrollController';
import { useAdaptiveQuality } from '../hooks/useAdaptiveQuality';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    setWebglAvailability(false);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function StaticWhiteStudioBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_30%_25%,#ffffff_0%,#f8f7f4_60%,#f1ede6_100%)]"
    >
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(166,124,82,0.08) 0px, rgba(166,124,82,0.08) 1px, transparent 1px, transparent 84px)',
        }}
      />
    </div>
  );
}

export function GlobalCanvas({ paused = false }: { paused?: boolean }) {
  const quality = useAdaptiveQuality();
  const reducedMotion = usePrefersReducedMotion();
  const [supported] = useState<boolean>(() => isWebGLSupported());
  const eventRoot =
    typeof document !== 'undefined' ? document.getElementById('root') : null;

  useEffect(() => {
    setWebglAvailability(supported);
  }, [supported]);

  useEffect(() => {
    timelineState.webglPaused = paused;
  }, [paused]);

  // Pause rendering when browser tab is hidden to save battery & GPU
  useEffect(() => {
    const onVisibility = () => {
      timelineState.webglPaused = document.hidden || paused;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [paused]);

  if (!supported) {
    return <StaticWhiteStudioBackdrop />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticWhiteStudioBackdrop />}>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-white"
      >
        <Canvas
          shadows={quality.enableShadows}
          dpr={quality.dpr}
          frameloop={paused ? 'demand' : 'always'}
          camera={{ position: [0.4, 0.65, 7.6], fov: quality.isMobile ? 52 : 42, near: 0.1, far: 80 }}
          eventSource={eventRoot ?? undefined}
          eventPrefix="client"
          gl={{
            antialias: !quality.isLowPower,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
        >
          <SceneManager quality={quality} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
