import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenTable } from '../models/WoodenTable';
import { WoodenChair } from '../models/WoodenChair';
import { WoodenDoor } from '../models/WoodenDoor';
import { WoodenBed } from '../models/WoodenBed';
import { WoodenWardrobe } from '../models/WoodenWardrobe';
import { WoodenShelf } from '../models/WoodenShelf';
import { getBeveledTimberGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { setShowroomFocusIndex, timelineState } from '../animations/scrollController';
import { lerp } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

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

  const ringPositions: [number, number, number][] = [
    [0, 0.02, 0.25],       // Table
    [-1.4, 0.02, 0.4],     // Chair
    [-2.75, 0.02, -1.75],  // Door
    [2.65, 0.02, -1.15],   // Bed
    [0.45, 0.02, -2.75],   // Wardrobe
    [-1.65, 0.02, -2.55],  // Shelf
  ];

  useFrame((_, delta) => {
    const env = envelopeRef.current;
    if (!rootRef.current) return;
    rootRef.current.visible = env.weight > 0.005;
    if (!rootRef.current.visible) return;

    const focusIdx = timelineState.showroomFocusIndex;
    const target = ringPositions[focusIdx] ?? ringPositions[0];

    if (ringRef.current) {
      const s = Math.min(1, delta * 6.5);
      ringRef.current.position.x = lerp(ringRef.current.position.x, target[0], s);
      ringRef.current.position.z = lerp(ringRef.current.position.z, target[2], s);
    }
  });

  const handleSelect = (idx: number) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setShowroomFocusIndex(idx);
  };

  return (
    <group ref={rootRef} position={[0, -0.45, 0]}>
      {/* Warm Matte Studio Floor */}
      <mesh
        geometry={floorGeo}
        material={floorMat}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      />

      {/* Highlight selection floor ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0.25]}
      >
        <ringGeometry args={[1.0, 1.08, 48]} />
        <meshBasicMaterial color="#a67c52" transparent opacity={0.78} />
      </mesh>

      {/* Architectural Slatted Timber Backdrop Wall */}
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh
          key={`wall-slat-${i}`}
          geometry={slatGeo}
          material={slatMat}
          position={[(i - 7.5) * 0.56, 1.8, -3.9]}
          receiveShadow
        />
      ))}

      {/* 0: Wooden Table */}
      <group
        position={[0, 0, 0.25]}
        scale={0.7}
        onClick={handleSelect(0)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <WoodenTable species="teak" assemblyProgress={1} />
      </group>

      {/* 1: Wooden Chair */}
      <group
        position={[-1.4, 0, 0.4]}
        rotation={[0, 0.55, 0]}
        scale={0.82}
        onClick={handleSelect(1)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <WoodenChair species="hardwood" assemblyProgress={1} />
      </group>

      {/* 2: Architectural Wooden Door */}
      <group
        position={[-2.75, 0, -1.75]}
        rotation={[0, 0.42, 0]}
        scale={0.82}
        onClick={handleSelect(2)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <WoodenDoor species="sal" assemblyProgress={1} openProgress={0.18} />
      </group>

      {/* 3: Wooden Bed */}
      <group
        position={[2.65, 0, -1.15]}
        rotation={[0, -0.42, 0]}
        scale={0.72}
        onClick={handleSelect(3)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <WoodenBed species="teak" assemblyProgress={1} />
      </group>

      {/* 4: Wooden Wardrobe */}
      <group
        position={[0.45, 0, -2.75]}
        rotation={[0, -0.1, 0]}
        scale={0.82}
        onClick={handleSelect(4)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <WoodenWardrobe species="hardwood" assemblyProgress={1} doorOpen={0.38} />
      </group>

      {/* 5: Wooden Display Shelf */}
      <group
        position={[-1.65, 0, -2.55]}
        rotation={[0, 0.25, 0]}
        scale={0.85}
        onClick={handleSelect(5)}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <WoodenShelf species="pine" />
      </group>
    </group>
  );
}
