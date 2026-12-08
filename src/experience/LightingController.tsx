import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { timelineState } from '../animations/scrollController';
import { interpolateCameraAndAtmosphere } from '../animations/transformationTimeline';

import type { AdaptiveQualityConfig } from '../hooks/useAdaptiveQuality';

interface LightingControllerProps {
  quality: AdaptiveQualityConfig;
  enableShadows: boolean;
  shadowMapSize: number;
  isLowPower: boolean;
}

export function LightingController({
  quality,
  enableShadows,
  shadowMapSize,
  isLowPower,
}: LightingControllerProps) {
  const { scene } = useThree();
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const targetBg = useRef(new THREE.Color('#ffffff'));
  const currentBg = useRef(new THREE.Color('#ffffff'));

  useFrame((_, delta) => {
    const atmo = interpolateCameraAndAtmosphere(timelineState, quality);
    const smooth = Math.min(1, delta * 4.5);

    targetBg.current.set(atmo.bgColor);
    currentBg.current.lerp(targetBg.current, smooth);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(currentBg.current);
    } else {
      scene.background = currentBg.current.clone();
    }

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(currentBg.current);
    }

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        atmo.ambientIntensity,
        smooth
      );
    }

    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        atmo.keyLightIntensity,
        smooth
      );
      keyLightRef.current.position.lerp(
        new THREE.Vector3(...atmo.keyLightPosition),
        smooth
      );
    }
  });

  return (
    <>
      {/* Pure White Architectural Studio Cyclorama Backdrop & Fog */}
      <color attach="background" args={['#ffffff']} />
      <fogExp2 attach="fog" args={['#ffffff', 0.015]} />

      {/* Soft Studio Ambient + Natural Bounce Illumination */}
      <ambientLight ref={ambientRef} intensity={0.86} color="#ffffff" />
      <hemisphereLight args={['#ffffff', '#efe8dc', 0.72]} />

      {/* Primary Studio Softbox Key Light casting crisp subtle shadows */}
      <directionalLight
        ref={keyLightRef}
        position={[5, 8, 6]}
        intensity={2.05}
        color="#fff8ef"
        castShadow={enableShadows}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
      />

      {/* Cool Architectural Studio Side Fill */}
      <directionalLight position={[-6, 4.5, -3]} intensity={0.8} color="#eef3f7" />

      {/* Warm Back Edge Rim Highlight for chamfered wood bevels */}
      <directionalLight position={[0, 4, -6]} intensity={0.7} color="#ffe9cf" />

      {/* Local Procedural Studio Environment (zero external network fetches) */}
      <Environment resolution={128}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#ffffff"
            scale={[10, 5, 1]}
            position={[0, 5, -5]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#fff3e2"
            scale={[6, 4, 1]}
            position={[6, 2, 2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#f5f8fc"
            scale={[6, 4, 1]}
            position={[-6, 2, 2]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      {/* Transparent Shadow-Catcher Studio Floor at unified y = -0.45 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.451, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <shadowMaterial transparent opacity={0.14} color="#3b2616" />
      </mesh>

      {/* Soft Realistic Contact Shadows beneath floating & assembled wooden pieces */}
      {!isLowPower && (
        <ContactShadows
          position={[0, -0.449, 0]}
          opacity={0.34}
          scale={13}
          blur={2.5}
          far={4.2}
          resolution={quality.isMobile ? 128 : 256}
          color="#3a2414"
          frames={quality.isMobile ? 2 : Infinity}
        />
      )}
    </>
  );
}
