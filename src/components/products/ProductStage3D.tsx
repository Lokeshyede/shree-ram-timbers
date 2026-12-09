import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Layers, RotateCw } from 'lucide-react';
import * as THREE from 'three';
import { GLBModelWrapper } from '../../models/GLBModelWrapper';
import { WoodPlank } from '../../models/WoodPlank';
import { WoodenPackagingBox } from '../../models/WoodenPackagingBox';
import { IndustrialWoodenCrate } from '../../models/IndustrialWoodenCrate';
import { WoodenPallet } from '../../models/WoodenPallet';
import { WoodenDoorFrame } from '../../models/WoodenDoorFrame';
import { WoodenWindowFrame } from '../../models/WoodenWindowFrame';
import { CustomIndustrialPackaging } from '../../models/CustomIndustrialPackaging';
import { useAdaptiveQuality } from '../../hooks/useAdaptiveQuality';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { ModelType, ProductItem, WoodSpeciesId } from '../../types';

const MODEL_BOUNDS: Record<ModelType, { w: number; h: number; d: number }> = {
  'timber-block': { w: 2.8, h: 1.5, d: 1.4 },
  'packaging-box': { w: 2.1, h: 1.25, d: 1.35 },
  'industrial-crate': { w: 1.9, h: 1.15, d: 1.3 },
  'wooden-pallet': { w: 1.6, h: 0.45, d: 1.35 },
  'door-frame': { w: 1.35, h: 2.15, d: 0.35 },
  'window-frame': { w: 1.55, h: 1.4, d: 0.25 },
  'custom-packaging': { w: 2.25, h: 1.3, d: 1.5 },
};

function ResponsiveProductCamera({
  modelType,
  exploded,
}: {
  modelType: ModelType;
  exploded: boolean;
}) {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const fov = aspect < 0.85 ? 48 : 42;
    camera.fov = fov;

    const bounds = MODEL_BOUNDS[modelType] ?? { w: 2.6, h: 2.0, d: 1.8 };
    const spread = exploded ? 1.55 : 1.0;
    const tanV = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));
    const tanH = tanV * aspect;

    const dW = ((bounds.w * spread) / 2) / Math.max(0.1, tanH * 0.72) + bounds.d * 0.45;
    const dH = ((bounds.h * spread) / 2) / Math.max(0.1, tanV * 0.72) + bounds.d * 0.45;
    const dist = Math.max(3.4, dW, dH);

    const dir = new THREE.Vector3(2.8, 1.75, 3.7).normalize();
    camera.position.copy(dir.multiplyScalar(dist));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, modelType, exploded]);

  return null;
}

function ProceduralProductModel({
  product,
  species,
  exploded,
}: {
  product: ProductItem;
  species: WoodSpeciesId;
  exploded: boolean;
}) {
  const explosion = exploded ? 1 : 0;

  switch (product.modelType) {
    case 'timber-block':
      return (
        <group>
          <WoodPlank species={species} dimensions={[2.3, 0.2, 0.45]} position={[0, exploded ? 0.45 : 0.24, 0]} />
          <WoodPlank species={species} dimensions={[2.3, 0.14, 0.42]} position={[0, 0, exploded ? 0.45 : 0]} />
          <WoodPlank species={species} dimensions={[2.3, 0.14, 0.42]} position={[0, exploded ? -0.45 : -0.18, 0]} />
        </group>
      );
    case 'packaging-box':
      return <WoodenPackagingBox species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.58, 0]} scale={1} />;
    case 'industrial-crate':
      return <IndustrialWoodenCrate species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.5, 0]} scale={1.08} />;
    case 'wooden-pallet':
      return <WoodenPallet species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.1, 0]} scale={1.2} />;
    case 'door-frame':
      return <WoodenDoorFrame species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -1.03, 0]} scale={0.95} />;
    case 'window-frame':
      return <WoodenWindowFrame species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.62, 0]} scale={1.05} />;
    case 'custom-packaging':
      return <CustomIndustrialPackaging species={species} assemblyProgress={1} explosionFactor={explosion} position={[0, -0.58, 0]} scale={0.92} />;
  }
}

interface ProductStage3DProps {
  product: ProductItem;
  species: WoodSpeciesId;
  exploded: boolean;
  autoRotate: boolean;
  onToggleExploded: () => void;
  onToggleAutoRotate: () => void;
  containerClassName?: string;
}

export function ProductStage3D({
  product,
  species,
  exploded,
  autoRotate,
  onToggleExploded,
  onToggleAutoRotate,
  containerClassName = 'h-[40dvh] min-h-[260px] max-h-[540px]',
}: ProductStage3DProps) {
  const quality = useAdaptiveQuality();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={`relative w-full bg-[radial-gradient(circle_at_center,#ffffff_0%,#f8f7f4_100%)] overflow-hidden ${containerClassName}`}
    >
      <Canvas
        shadows={quality.enableShadows}
        dpr={quality.dpr}
        camera={{ position: [2.9, 1.85, 3.9], fov: 42 }}
        gl={{ antialias: !quality.isLowPower, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={['#f8f7f4']} />
        <ResponsiveProductCamera modelType={product.modelType} exploded={exploded} />
        <ambientLight intensity={0.86} color="#ffffff" />
        <directionalLight
          position={[4, 7, 5]}
          intensity={2.0}
          castShadow={quality.enableShadows}
          color="#fff8ef"
        />
        <directionalLight position={[-4, 3, -4]} intensity={0.85} color="#eef3f7" />

        <Environment resolution={128}>
          <Lightformer form="rect" intensity={1.6} color="#ffffff" scale={[8, 4, 1]} position={[0, 5, -3]} />
          <Lightformer form="rect" intensity={1.0} color="#fff2de" scale={[5, 4, 1]} position={[5, 2, 2]} />
        </Environment>

        <GLBModelWrapper
          glbPath={product.glbPath}
          fallback={
            <ProceduralProductModel
              product={product}
              species={species}
              exploded={exploded}
            />
          }
        />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.06, 0]} receiveShadow>
          <circleGeometry args={[5, 48]} />
          <shadowMaterial transparent opacity={0.14} color="#3a2414" />
        </mesh>

        <OrbitControls
          enableDamping
          dampingFactor={0.07}
          autoRotate={autoRotate && !reducedMotion}
          autoRotateSpeed={1.2}
          minDistance={2.2}
          maxDistance={9.5}
        />
      </Canvas>

      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="hidden sm:inline-block rounded-full border border-[#1a1a1a]/10 bg-white/92 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#54351f] shadow-xs">
          Drag 360° · Pinch or scroll to zoom
        </span>
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onToggleAutoRotate}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs cursor-pointer ${
              autoRotate
                ? 'border-[#54351f] bg-[#54351f] text-white'
                : 'border-[#1a1a1a]/15 bg-white text-[#1a1a1a] hover:border-[#a67c52]'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Spin</span>
          </button>
          <button
            type="button"
            onClick={onToggleExploded}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#1a1a1a]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#1a1a1a] shadow-xs hover:border-[#54351f] cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-[#a67c52]" />
            <span>{exploded ? 'Assembled' : 'Exploded'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}