import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { SCENE_SEQUENCE } from '../config/sceneConfig';
import { timelineState } from '../animations/scrollController';
import { computeSceneEnvelopes, type SceneWeightEnvelope } from '../animations/transformationTimeline';
import { lerp } from '../animations/assemblyTimeline';
import { LightingController } from './LightingController';
import { CameraController } from './CameraController';
import { DustParticles } from './DustParticles';
import { HeroTimberScene } from '../scenes/HeroTimberScene';
import { TimberProcessingScene } from '../scenes/TimberProcessingScene';
import { TimberCollectionScene } from '../scenes/TimberCollectionScene';
import { TableAssemblyScene } from '../scenes/TableAssemblyScene';
import { ChairAssemblyScene } from '../scenes/ChairAssemblyScene';
import { DoorAssemblyScene } from '../scenes/DoorAssemblyScene';
import { BedAssemblyScene } from '../scenes/BedAssemblyScene';
import { WardrobeAssemblyScene } from '../scenes/WardrobeAssemblyScene';
import { CraftsmanshipScene } from '../scenes/CraftsmanshipScene';
import { ShowroomScene } from '../scenes/ShowroomScene';
import { BrandRevealScene } from '../scenes/BrandRevealScene';
import { disposeAllWoodTextures } from '../materials/WoodTextureGenerator';
import { disposeCachedGeometries } from '../models/BeveledWoodGeometry';
import type { AdaptiveQualityConfig } from '../hooks/useAdaptiveQuality';
import type { SceneId } from '../types';

const defaultEnvelope = (): SceneWeightEnvelope => ({
  weight: 0,
  localProgress: 0,
  exitExplosion: 0,
});

interface SceneManagerProps {
  quality: AdaptiveQualityConfig;
  reducedMotion: boolean;
}

export function SceneManager({ quality, reducedMotion }: SceneManagerProps) {
  const envelopesRef = useRef<Record<SceneId, SceneWeightEnvelope>>({
    hero: { weight: 1, localProgress: 0, exitExplosion: 0 },
    about: defaultEnvelope(),
    collection: defaultEnvelope(),
    table: defaultEnvelope(),
    chair: defaultEnvelope(),
    door: defaultEnvelope(),
    bed: defaultEnvelope(),
    wardrobe: defaultEnvelope(),
    craftsmanship: defaultEnvelope(),
    showroom: defaultEnvelope(),
    catalogue: defaultEnvelope(),
    gallery: defaultEnvelope(),
    contact: defaultEnvelope(),
  });

  // Individual stable refs passed down so child scenes never re-render when envelopes update
  const heroEnv = useRef(defaultEnvelope());
  const aboutEnv = useRef(defaultEnvelope());
  const collectionEnv = useRef(defaultEnvelope());
  const tableEnv = useRef(defaultEnvelope());
  const chairEnv = useRef(defaultEnvelope());
  const doorEnv = useRef(defaultEnvelope());
  const bedEnv = useRef(defaultEnvelope());
  const wardrobeEnv = useRef(defaultEnvelope());
  const craftsmanshipEnv = useRef(defaultEnvelope());
  const showroomEnv = useRef(defaultEnvelope());
  const contactEnv = useRef(defaultEnvelope());

  useEffect(() => {
    return () => {
      disposeAllWoodTextures();
      disposeCachedGeometries();
    };
  }, []);

  useFrame((_, delta) => {
    if (timelineState.webglPaused) return;

    // Smoothly damp scroll progress per scene in 60fps loop (zero React re-renders)
    const damp = reducedMotion ? 1 : Math.min(1, delta * 7.5);
    SCENE_SEQUENCE.forEach((s) => {
      const target = timelineState.sceneProgress[s.id] ?? 0;
      const prev = timelineState.dampedSceneProgress[s.id] ?? 0;
      timelineState.dampedSceneProgress[s.id] = lerp(prev, target, damp);
    });

    const computed = computeSceneEnvelopes(timelineState);
    envelopesRef.current = computed;

    heroEnv.current = computed.hero;
    aboutEnv.current = computed.about;
    collectionEnv.current = computed.collection;
    tableEnv.current = computed.table;
    chairEnv.current = computed.chair;
    doorEnv.current = computed.door;
    bedEnv.current = computed.bed;
    wardrobeEnv.current = computed.wardrobe;
    craftsmanshipEnv.current = computed.craftsmanship;
    showroomEnv.current = computed.showroom;
    contactEnv.current = computed.contact;
  });

  return (
    <>
      <LightingController
        isMobile={quality.isMobile}
        enableShadows={quality.enableShadows}
        shadowMapSize={quality.shadowMapSize}
        isLowPower={quality.isLowPower}
      />
      <CameraController isMobile={quality.isMobile} reducedMotion={reducedMotion} />
      <DustParticles count={quality.particleCount} reducedMotion={reducedMotion} />

      <HeroTimberScene envelopeRef={heroEnv} reducedMotion={reducedMotion} />
      <TimberProcessingScene envelopeRef={aboutEnv} />
      <TimberCollectionScene envelopeRef={collectionEnv} reducedMotion={reducedMotion} />
      <TableAssemblyScene envelopeRef={tableEnv} />
      <ChairAssemblyScene envelopeRef={chairEnv} />
      <DoorAssemblyScene envelopeRef={doorEnv} />
      <BedAssemblyScene envelopeRef={bedEnv} />
      <WardrobeAssemblyScene envelopeRef={wardrobeEnv} />
      <CraftsmanshipScene envelopeRef={craftsmanshipEnv} reducedMotion={reducedMotion} />
      <ShowroomScene envelopeRef={showroomEnv} />
      <BrandRevealScene envelopeRef={contactEnv} reducedMotion={reducedMotion} />
    </>
  );
}
