import React, { Component, Suspense } from 'react';
import { useGLTF } from '@react-three/drei';

interface GLBModelProps {
  glbPath?: string;
  fallback: React.ReactNode;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadedGLB({
  path,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  path: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const gltf = useGLTF(path);
  return (
    <primitive
      object={gltf.scene.clone()}
      scale={scale}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    />
  );
}

/**
 * Seamlessly loads an external Blender .glb/.gltf model when `glbPath` is configured
 * in `src/data/products.ts`, falling back immediately to the procedural 3D model.
 */
export function GLBModelWrapper({
  glbPath,
  fallback,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: GLBModelProps) {
  if (!glbPath) {
    return <>{fallback}</>;
  }

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGLB
          path={glbPath}
          scale={scale}
          position={position}
          rotation={rotation}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}
