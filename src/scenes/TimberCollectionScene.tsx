import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIMBER_SPECIES } from '../config/timberConfig';
import { getBeveledTimberGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { setActiveSpeciesIndex, setHoveredSpeciesIndex, timelineState } from '../animations/scrollController';
import { lerp } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';
import type { WoodSpeciesId } from '../types';

function TimberSpecimenMesh({
  species,
  index,
  onSelect,
  onHover,
  groupRefCallback,
}: {
  species: WoodSpeciesId;
  index: number;
  onSelect: (idx: number) => void;
  onHover: (idx: number | null) => void;
  groupRefCallback: (el: THREE.Group | null) => void;
}) {
  const { faceMaterial, endGrainMaterial } = useWoodMaterial(species);
  const mainGeo = useMemo(
    () => getBeveledTimberGeometry(0.95, 1.35, 0.32, 0.022, index * 0.21),
    [index]
  );
  const endCapGeo = useMemo(
    () => getBeveledTimberGeometry(0.86, 0.05, 0.26, 0.008, index * 0.3),
    [index]
  );

  return (
    <group
      ref={groupRefCallback}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(index);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      <mesh geometry={mainGeo} material={faceMaterial} castShadow receiveShadow />
      {/* Top End-Grain Growth Ring Showcase Cap */}
      <mesh
        geometry={endCapGeo}
        material={endGrainMaterial}
        position={[0, 0.68, 0]}
        castShadow
      />
    </group>
  );
}

export function TimberCollectionScene({
  envelopeRef,
  reducedMotion,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const specimenRefs = useRef<(THREE.Group | null)[]>([]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const env = envelopeRef.current;
    if (!rootRef.current) return;
    rootRef.current.visible = env.weight > 0.005;
    if (!rootRef.current.visible) return;

    const activeIdx =
      timelineState.hoveredSpeciesIndex !== null
        ? timelineState.hoveredSpeciesIndex
        : timelineState.selectedSpeciesIndex;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const smooth = Math.min(1, delta * 5.5);

    TIMBER_SPECIES.forEach((_, idx) => {
      const grp = specimenRefs.current[idx];
      if (!grp) return;

      const offsetFromActive = idx - activeIdx;
      const isFocused = idx === activeIdx;

      // Active sample zooms cleanly into right-center showcase; previous samples drift off left/back
      const targetX = isFocused ? -0.95 : -0.95 + offsetFromActive * 1.95;
      const targetY = isFocused ? 0.15 : -0.35 - Math.abs(offsetFromActive) * 0.25;
      const targetZ = isFocused ? 1.45 : -1.2 - Math.abs(offsetFromActive) * 0.85;
      const targetScale = isFocused ? 1.18 : 0.72;

      grp.position.x = lerp(grp.position.x, targetX, smooth);
      grp.position.y = lerp(
        grp.position.y,
        targetY + (reducedMotion ? 0 : Math.sin(t * 0.9 + idx) * 0.05),
        smooth
      );
      grp.position.z = lerp(grp.position.z, targetZ, smooth);

      const s = lerp(grp.scale.x, targetScale, smooth);
      grp.scale.setScalar(s);

      // Reveal grain & end-grain smoothly
      const targetRotY = isFocused ? 0.45 + Math.sin(t * 0.55) * 0.42 : offsetFromActive * 0.5;
      const targetRotX = isFocused ? 0.16 : 0.05;
      grp.rotation.y = lerp(grp.rotation.y, targetRotY, smooth);
      grp.rotation.x = lerp(grp.rotation.x, targetRotX, smooth);
    });
  });

  return (
    <group ref={rootRef}>
      {TIMBER_SPECIES.map((spec, idx) => (
        <TimberSpecimenMesh
          key={spec.id}
          species={spec.id}
          index={idx}
          onSelect={setActiveSpeciesIndex}
          onHover={setHoveredSpeciesIndex}
          groupRefCallback={(el) => {
            specimenRefs.current[idx] = el;
          }}
        />
      ))}
    </group>
  );
}
