import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIMBER_SPECIES } from '../config/timberConfig';
import { getBeveledTimberGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { setActiveSpeciesIndex, setHoveredSpeciesIndex, timelineState } from '../animations/scrollController';
import { lerp, rangeProgress } from '../animations/assemblyTimeline';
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
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const specimenRefs = useRef<(THREE.Group | null)[]>([]);
  const hoverBlendRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((_, delta) => {
    const env = envelopeRef.current;
    if (!rootRef.current) return;
    rootRef.current.visible = env.weight > 0.005;
    if (!rootRef.current.visible) return;

    const p = env.localProgress;
    const envelopeScale = Math.max(0.001, env.scale);
    rootRef.current.scale.setScalar(envelopeScale);
    rootRef.current.position.y = env.stageDriftY * 0.5;

    // Continuous scroll-driven carousel index [0..4] across 0.08..0.88
    const scrollFocus = rangeProgress(p, 0.08, 0.88) * (TIMBER_SPECIES.length - 1);
    let activeFocus = scrollFocus;
    if (timelineState.hoveredSpeciesIndex !== null) {
      const target = timelineState.hoveredSpeciesIndex;
      const cur = hoverBlendRef.current ?? scrollFocus;
      hoverBlendRef.current = lerp(cur, target, 1 - Math.exp(-Math.min(delta, 0.05) * 10));
      activeFocus = hoverBlendRef.current;
    } else {
      hoverBlendRef.current = null;
    }

    const sp = timelineState.explodeSpreadScale;
    const exitFlare = rangeProgress(p, 0.88, 1.0);

    TIMBER_SPECIES.forEach((_, idx) => {
      const grp = specimenRefs.current[idx];
      if (!grp) return;

      const offset = idx - activeFocus;
      const focusStrength = Math.max(0, 1 - Math.abs(offset));
      const absOff = Math.abs(offset);

      const targetX = offset * (1.85 * sp) + Math.sign(offset || 0) * exitFlare * 0.65;
      const targetY = lerp(-0.3 - absOff * 0.18, 0.12, focusStrength) + exitFlare * 0.25;
      const targetZ = lerp(-1.2 - absOff * 0.78, 1.35, focusStrength);
      const targetScale = lerp(0.7, 1.16, focusStrength);

      grp.position.set(targetX, targetY, targetZ);
      grp.scale.setScalar(targetScale);

      // Deterministic angle revealing plank face & top end-grain rings identically in forward/reverse scroll
      const grainSweep = Math.sin(focusStrength * Math.PI * 0.5) * (0.28 + Math.sin(p * Math.PI * 5) * 0.18);
      grp.rotation.y = lerp(offset * 0.48, 0.36 + grainSweep, focusStrength);
      grp.rotation.x = lerp(0.05, 0.17, focusStrength);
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
