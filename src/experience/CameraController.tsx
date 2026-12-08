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

  // Sync dynamic camera FOV and explode spread factor whenever viewport dimensions change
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
    const parallaxScale = reducedMotion || quality.isMobile || quality.isTablet ? 0 : 0.24;

    desiredPos.current.set(
      atmo.camPos[0] + timelineState.mouseX * parallaxScale,
      atmo.camPos[1] + timelineState.mouseY * parallaxScale * 0.55,
      atmo.camPos[2]
    );
    desiredTarget.current.set(
      atmo.camTarget[0],
      atmo.camTarget[1],
      atmo.camTarget[2]
    );

    const smooth = reducedMotion ? 1 : Math.min(1, delta * 6.0);
    camera.position.lerp(desiredPos.current, smooth);
    currentTarget.current.lerp(desiredTarget.current, smooth);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
