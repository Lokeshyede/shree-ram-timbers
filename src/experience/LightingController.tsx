import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { timelineState } from '../animations/scrollController';
import { interpolateCameraAndAtmosphere } from '../animations/transformationTimeline';

import type { AdaptiveQualityConfig } from '../hooks/useAdaptiveQuality';

interface LightingControllerProps {
  quality: AdaptiveQualityConfig;
  enableShadows: boolean;
  shadowMapSize: number;
}

export function LightingController({
  quality,
  enableShadows,
  shadowMapSize,
}: LightingControllerProps) {
  const { scene } = useThree();
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemisphereRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const topLightRef = useRef<THREE.DirectionalLight>(null);
  const targetBg = useRef(new THREE.Color('#ffffff'));
  const currentBg = useRef(new THREE.Color('#ffffff'));
  const targetKeyPos = useRef(new THREE.Vector3(5, 8, 6));
  const targetFillPos = useRef(new THREE.Vector3(-6, 4.5, -3));
  const targetRimPos = useRef(new THREE.Vector3(0, 4, -6));
  const targetTopPos = useRef(new THREE.Vector3(0, 8, 0));
  const lastJumpRef = useRef(0);

  useFrame((_, delta) => {
    const atmo = interpolateCameraAndAtmosphere(timelineState, quality);
    const jumped = timelineState.jumpSerial !== lastJumpRef.current;
    lastJumpRef.current = timelineState.jumpSerial;
    const smooth = jumped ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 18);

    // Background color interpolation
    targetBg.current.setHex(atmo.bgColorHex);
    currentBg.current.lerp(targetBg.current, smooth);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(currentBg.current);
    } else {
      scene.background = currentBg.current.clone();
    }

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(currentBg.current);
    }

    // Ambient light
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        atmo.ambientIntensity,
        smooth
      );
    }

    // Hemisphere light for natural sky/ground bounce
    if (hemisphereRef.current) {
      hemisphereRef.current.intensity = THREE.MathUtils.lerp(
        hemisphereRef.current.intensity,
        atmo.ambientIntensity * 0.85,
        smooth
      );
    }

    // Key light (main studio softbox)
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        atmo.keyLightIntensity,
        smooth
      );
      targetKeyPos.current.set(
        atmo.keyLightPosition[0],
        atmo.keyLightPosition[1],
        atmo.keyLightPosition[2]
      );
      keyLightRef.current.position.lerp(targetKeyPos.current, smooth);
      // Update shadow camera to follow key light
      keyLightRef.current.shadow.camera.updateProjectionMatrix();
    }

    // Fill light (cool side fill)
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        atmo.keyLightIntensity * 0.35,
        smooth
      );
      targetFillPos.current.set(-6, 4.5, -3);
      fillLightRef.current.position.lerp(targetFillPos.current, smooth);
    }

    // Rim light (warm edge highlight)
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        atmo.keyLightIntensity * 0.28,
        smooth
      );
      targetRimPos.current.set(0, 4, -6);
      rimLightRef.current.position.lerp(targetRimPos.current, smooth);
    }

    // Top light (overhead studio softbox)
    if (topLightRef.current) {
      topLightRef.current.intensity = THREE.MathUtils.lerp(
        topLightRef.current.intensity,
        atmo.keyLightIntensity * 0.45,
        smooth
      );
      targetTopPos.current.set(0, 9, 0);
      topLightRef.current.position.lerp(targetTopPos.current, smooth);
    }
  });

  return (
    <>
      {/* Pure White Architectural Studio Cyclorama Backdrop & Fog */}
      <color attach="background" args={['#ffffff']} />
      <fogExp2 attach="fog" args={['#ffffff', 0.012]} />

      {/* Soft Studio Ambient - Base Illumination */}
      <ambientLight ref={ambientRef} intensity={0.9} color="#ffffff" />
      
      {/* Hemisphere Light - Natural Sky/Ground Bounce */}
      <hemisphereLight ref={hemisphereRef} args={['#ffffff', '#f0ebe0', 0.78]} />

      {/* Primary Studio Softbox Key Light - Large rectangular source for soft shadows */}
      <directionalLight
        ref={keyLightRef}
        position={[5, 8, 6]}
        intensity={2.15}
        color="#fff9f0"
        castShadow={enableShadows}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={0.5}
        shadow-camera-far={35}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.00008}
        shadow-normalBias={0.03}
      />

      {/* Cool Architectural Studio Side Fill - Simulates large window/reflector */}
      <directionalLight
        ref={fillLightRef}
        position={[-6, 4.5, -3]}
        intensity={0.75}
        color="#eef5fb"
      />

      {/* Warm Back Edge Rim Highlight - Accentuates chamfered bevels */}
      <directionalLight
        ref={rimLightRef}
        position={[0, 4, -6]}
        intensity={0.65}
        color="#fff0e0"
      />

      {/* Overhead Studio Top Light - Large ceiling softbox for clean top-down illumination */}
      <directionalLight
        ref={topLightRef}
        position={[0, 9, 0]}
        intensity={0.95}
        color="#fffff5"
        castShadow={false}
      />

      {/* Local Procedural Studio Environment - Rectangular Lightformers for realistic reflections */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          {/* Main ceiling softbox - Large overhead */}
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#ffffff"
            scale={[14, 8, 1]}
            position={[0, 7, -6]}
          />
          {/* Front key reflector - Large white card */}
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#fffaf0"
            scale={[10, 5, 1]}
            position={[0, 4, -8]}
            target={[0, 0.5, 0]}
          />
          {/* Right side fill card */}
          <Lightformer
            form="rect"
            intensity={1.0}
            color="#f0f4fb"
            scale={[7, 5, 1]}
            position={[8, 3, 2]}
            target={[0, 0.5, 0]}
          />
          {/* Left side fill card */}
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#faf8f0"
            scale={[7, 5, 1]}
            position={[-8, 3, 2]}
            target={[0, 0.5, 0]}
          />
          {/* Back rim reflector - Warm edge kick */}
          <Lightformer
            form="rect"
            intensity={0.7}
            color="#fff3e8"
            scale={[8, 4, 1]}
            position={[0, 3.5, 7]}
            target={[0, 0.8, 0]}
          />
          {/* Small accent highlights for wood grain sparkle */}
          <Lightformer
            form="rect"
            intensity={0.5}
            color="#ffffff"
            scale={[2, 1, 1]}
            position={[4, 5, -4]}
            target={[0.8, 0.3, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.4}
            color="#fff8ef"
            scale={[2, 1, 1]}
            position={[-4, 5, -4]}
            target={[-0.8, 0.3, 0]}
          />
        </group>
      </Environment>

      {/* Circular Shadow-Catcher Studio Floor - Large enough for all products */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.451, 0]} receiveShadow>
        <circleGeometry args={[8.5, 64]} />
        <shadowMaterial transparent opacity={0.16} color="#3d2818" />
      </mesh>

      {/* Secondary larger shadow catcher for far exploded pieces */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.451, 0]} receiveShadow>
        <circleGeometry args={[14, 64]} />
        <shadowMaterial transparent opacity={0.06} color="#3d2818" />
      </mesh>
    </>
  );
}
