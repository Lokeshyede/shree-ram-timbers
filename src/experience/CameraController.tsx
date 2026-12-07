import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { timelineState } from '../animations/scrollController';
import { interpolateCameraAndAtmosphere } from '../animations/transformationTimeline';
import type { AdaptiveQualityConfig } from '../hooks/useAdaptiveQuality';

interface CameraControllerProps {
  quality: AdaptiveQualityConfig;
  reducedMotion: boolean;
}

export function CameraController({
  quality,
  reducedMotion,
}: CameraControllerProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0.35, 0.72, 7.2));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.35, 0));
  const currentTarget = useRef(new THREE.Vector3(0, 0.35, 0));
  const lastJumpRef = useRef(0);

  useEffect(() => {
    timelineState.explodeSpreadScale = quality.explodeSpreadScale;
    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - quality.fov) > 0.1) {
        camera.fov = quality.fov;
        camera.updateProjectionMatrix();
      }
    }
  }, [camera, quality.fov, quality.explodeSpreadScale]);

  useFrame((_, delta) => {
    const atmo = interpolateCameraAndAtmosphere(timelineState, quality);
    const parallaxScale = reducedMotion || quality.isMobile || quality.isTablet ? 0 : 0.22;

    desiredPos.current.set(
      atmo.camPos[0] + timelineState.mouseX * parallaxScale,
      atmo.camPos[1] + timelineState.mouseY * parallaxScale * 0.5,
      atmo.camPos[2]
    );
    desiredTarget.current.set(
      atmo.camTarget[0],
      atmo.camTarget[1],
      atmo.camTarget[2]
    );

    const jumped = timelineState.jumpSerial !== lastJumpRef.current;
    lastJumpRef.current = timelineState.jumpSerial;
    const snap = reducedMotion || jumped;
    const smooth = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 20);
    if (camera.position.distanceToSquared(desiredPos.current) < 1e-6) {
      camera.position.copy(desiredPos.current);
    } else {
      camera.position.lerp(desiredPos.current, smooth);
    }

    if (currentTarget.current.distanceToSquared(desiredTarget.current) < 1e-6) {
      currentTarget.current.copy(desiredTarget.current);
    } else {
      currentTarget.current.lerp(desiredTarget.current, smooth);
    }
    camera.lookAt(currentTarget.current);
  });

  return null;
}
