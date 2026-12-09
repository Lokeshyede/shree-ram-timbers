import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenPackagingBox } from '../models/WoodenPackagingBox';
import { IndustrialWoodenCrate } from '../models/IndustrialWoodenCrate';
import { WoodenPallet } from '../models/WoodenPallet';
import { WoodenDoorFrame } from '../models/WoodenDoorFrame';
import { WoodenWindowFrame } from '../models/WoodenWindowFrame';
import { CustomIndustrialPackaging } from '../models/CustomIndustrialPackaging';
import { getBeveledTimberGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { setShowroomFocusIndex } from '../animations/scrollController';
import { clamp01, lerp, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

// Showroom hotspot positions for industrial products
const RING_POSITIONS: [number, number, number][] = [
  [0, 0.02, 0.25],       // Packaging Box
  [-1.68, 0.02, 0.45],    // Industrial Crate
  [-2.75, 0.02, -1.75],  // Wooden Pallet
  [2.65, 0.02, -1.15],   // Door Frame
  [0.45, 0.02, -2.75],   // Window Frame
  [-1.65, 0.02, -2.55],  // Custom Packaging
];

export function ShowroomScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const { faceMaterial: slatMat } = useWoodMaterial('pine');
  const slatGeo = useMemo(() => getBeveledTimberGeometry(0.1, 3.6, 0.08, 0.008, 0.2), []);
  const floorGeo = useMemo(() => new THREE.CircleGeometry(10.5, 64), []);
  const floorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f8f7f4',
        roughness: 0.88,
        metalness: 0.01,
      }),
    []
  );

  useFrame(() => {
    const env = envelopeRef.current;
    if (!rootRef.current) return;
    rootRef.current.visible = env.weight > 0.005;
    if (!rootRef.current.visible) return;

    const p = env.localProgress;
    const envelopeScale = Math.max(0.001, env.scale);
    rootRef.current.scale.setScalar(envelopeScale);
    rootRef.current.position.y = -0.45 + env.stageDriftY * 0.45;

    // Deterministic interpolated floor highlight ring tracking p across the 6 showroom spotlights
    if (ringRef.current) {
      const f = rangeProgress(p, 0.1, 0.88) * (RING_POSITIONS.length - 1);
      const i0 = Math.min(RING_POSITIONS.length - 1, Math.max(0, Math.floor(f)));
      const i1 = Math.min(RING_POSITIONS.length - 1, i0 + 1);
      const alpha = clamp01(f - i0);
      ringRef.current.position.x = lerp(RING_POSITIONS[i0][0], RING_POSITIONS[i1][0], alpha);
      ringRef.current.position.z = lerp(RING_POSITIONS[i0][2], RING_POSITIONS[i1][2], alpha);
    }
  });

  const handleSelect = (idx: number) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setShowroomFocusIndex(idx);
  };

  return (
    <group ref={rootRef} position={[0, -0.45, 0]}>
      <mesh
        geometry={floorGeo}
        material={floorMat}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      />

      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0.25]}
      >
        <ringGeometry args={[1.0, 1.08, 48]} />
        <meshBasicMaterial color="#a67c52" transparent opacity={0.78} />
      </mesh>

      {Array.from({ length: 16 }).map((_, i) => (
        <mesh
          key={`wall-slat-${i}`}
          geometry={slatGeo}
          material={slatMat}
          position={[(i - 7.5) * 0.56, 1.8, -3.9]}
          receiveShadow
        />
      ))}

      {/* 1. Industrial Wooden Packaging Box */}
      <group
        position={[0, 0, 0.25]}
        scale={0.7}
        onClick={handleSelect(0)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <WoodenPackagingBox species="sal" assemblyProgress={1} />
      </group>

      {/* 2. Industrial Wooden Crate */}
      <group
        position={[-1.68, 0, 0.45]}
        rotation={[0, 0.55, 0]}
        scale={0.82}
        onClick={handleSelect(1)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <IndustrialWoodenCrate species="pine" assemblyProgress={1} />
      </group>

      {/* 3. Wooden Pallet */}
      <group
        position={[-2.75, 0, -1.75]}
        rotation={[0, 0.42, 0]}
        scale={0.72}
        onClick={handleSelect(2)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <WoodenPallet species="hardwood" assemblyProgress={1} />
      </group>

      {/* 4. Wooden Door Frame (Chaukhat) */}
      <group
        position={[2.65, 0, -1.15]}
        rotation={[0, -0.42, 0]}
        scale={0.72}
        onClick={handleSelect(3)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <WoodenDoorFrame species="teak" assemblyProgress={1} />
      </group>

      {/* 5. Wooden Window Frame */}
      <group
        position={[0.45, 0, -2.75]}
        rotation={[0, -0.1, 0]}
        scale={0.82}
        onClick={handleSelect(4)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <WoodenWindowFrame species="sal" assemblyProgress={1} />
      </group>

      {/* 6. Custom Industrial Packaging */}
      <group
        position={[-1.65, 0, -2.55]}
        rotation={[0, 0.25, 0]}
        scale={0.85}
        onClick={handleSelect(5)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <CustomIndustrialPackaging species="hardwood" assemblyProgress={1} />
      </group>
    </group>
  );
}