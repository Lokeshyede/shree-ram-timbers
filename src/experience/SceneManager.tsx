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
  scale: 0,
  localProgress: 0,
  exitExplosion: 0,
  stageDriftY: 0,
});

interface SceneManagerProps {
  quality: AdaptiveQualityConfig;
  reducedMotion: boolean;
}

type EnvelopeRefsMap = Record<SceneId, React.MutableRefObject<SceneWeightEnvelope>>;

/**
 * Mounted FIRST inside SceneManager so R3F executes its useFrame strictly BEFORE
 * LightingController, CameraController, and every 3D scene consume envelopes & progress.
 */
function ScrollProgressUpdater({
  reducedMotion,
  envelopes,
}: {
  reducedMotion: boolean;
  envelopes: EnvelopeRefsMap;
}) {
  const lastJumpRef = useRef(0);

  useFrame((_, delta) => {
    if (timelineState.webglPaused) return;

    const jumped = timelineState.jumpSerial !== lastJumpRef.current;
    lastJumpRef.current = timelineState.jumpSerial;
    const snap = reducedMotion || jumped;
    const damp = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 20);

    SCENE_SEQUENCE.forEach((s) => {
      const target = timelineState.sceneProgress[s.id] ?? 0;
      const prev = timelineState.dampedSceneProgress[s.id] ?? 0;
      const diff = target - prev;
      timelineState.dampedSceneProgress[s.id] =
        Math.abs(diff) < 0.0005 || damp >= 0.999 ? target : lerp(prev, target, damp);
    });

    const computed = computeSceneEnvelopes(timelineState);
    envelopes.hero.current = computed.hero;
    envelopes.about.current = computed.about;
    envelopes.collection.current = computed.collection;
    envelopes.table.current = computed.table;
    envelopes.chair.current = computed.chair;
    envelopes.door.current = computed.door;
    envelopes.bed.current = computed.bed;
    envelopes.wardrobe.current = computed.wardrobe;
    envelopes.craftsmanship.current = computed.craftsmanship;
    envelopes.showroom.current = computed.showroom;
    envelopes.contact.current = computed.contact;
  });

  return null;
}

export function SceneManager({ quality, reducedMotion }: SceneManagerProps) {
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
  const catalogueEnv = useRef(defaultEnvelope());
  const galleryEnv = useRef(defaultEnvelope());
  const contactEnv = useRef(defaultEnvelope());

  const envelopesMap = useRef<EnvelopeRefsMap>({
    hero: heroEnv,
    about: aboutEnv,
    collection: collectionEnv,
    table: tableEnv,
    chair: chairEnv,
    door: doorEnv,
    bed: bedEnv,
    wardrobe: wardrobeEnv,
    craftsmanship: craftsmanshipEnv,
    showroom: showroomEnv,
    catalogue: catalogueEnv,
    gallery: galleryEnv,
    contact: contactEnv,
  });

  useEffect(() => {
    return () => {
      disposeAllWoodTextures();
      disposeCachedGeometries();
    };
  }, []);

  return (
    <>
      <ScrollProgressUpdater reducedMotion={reducedMotion} envelopes={envelopesMap.current} />
      <LightingController
        quality={quality}
        enableShadows={quality.enableShadows}
        shadowMapSize={quality.shadowMapSize}
      />
      <CameraController quality={quality} reducedMotion={reducedMotion} />
      <DustParticles count={quality.particleCount} reducedMotion={reducedMotion} />

      <HeroTimberScene envelopeRef={heroEnv} />
      <TimberProcessingScene envelopeRef={aboutEnv} />
      <TimberCollectionScene envelopeRef={collectionEnv} />
      <TableAssemblyScene envelopeRef={tableEnv} />
      <ChairAssemblyScene envelopeRef={chairEnv} />
      <DoorAssemblyScene envelopeRef={doorEnv} />
      <BedAssemblyScene envelopeRef={bedEnv} />
      <WardrobeAssemblyScene envelopeRef={wardrobeEnv} />
      <CraftsmanshipScene envelopeRef={craftsmanshipEnv} />
      <ShowroomScene envelopeRef={showroomEnv} />
      <BrandRevealScene envelopeRef={contactEnv} />
    </>
  );
}
