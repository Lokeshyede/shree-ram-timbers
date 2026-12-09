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
  const currentQuat = useRef(new THREE.Quaternion());
  const desiredQuat = useRef(new THREE.Quaternion());
  const lastJumpRef = useRef(0);
  const prevMouseX = useRef(0);
  const prevMouseY = useRef(0);

  useEffect(() => {
    timelineState.explodeSpreadScale = quality.explodeSpreadScale;
    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - quality.fov) > 0.1) {
        camera.fov = quality.fov;
        camera.updateProjectionMatrix();
      }
    }
    // Initialize quaternion from current camera orientation
    currentQuat.current.setFromRotationMatrix(camera.matrixWorld);
    desiredQuat.current.copy(currentQuat.current);
  }, [camera, quality.fov, quality.explodeSpreadScale]);

  useFrame((_, delta) => {
    const atmo = interpolateCameraAndAtmosphere(timelineState, quality);
    
    // Subtle desktop mouse parallax with smoothing
    const parallaxScale = reducedMotion || quality.isMobile || quality.isTablet ? 0 : 0.18;
    const targetMouseX = timelineState.mouseX * parallaxScale;
    const targetMouseY = timelineState.mouseY * parallaxScale * 0.5;
    
    // Smooth mouse movement for cinematic feel
    prevMouseX.current += (targetMouseX - prevMouseX.current) * Math.min(delta * 8, 1);
    prevMouseY.current += (targetMouseY - prevMouseY.current) * Math.min(delta * 8, 1);

    desiredPos.current.set(
      atmo.camPos[0] + prevMouseX.current,
      atmo.camPos[1] + prevMouseY.current,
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
    
    // Position interpolation with adaptive smoothing
    const posSmooth = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 18);
    if (camera.position.distanceToSquared(desiredPos.current) < 1e-6) {
      camera.position.copy(desiredPos.current);
    } else {
      camera.position.lerp(desiredPos.current, posSmooth);
    }

    // Target interpolation
    const targetSmooth = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 22);
    if (currentTarget.current.distanceToSquared(desiredTarget.current) < 1e-6) {
      currentTarget.current.copy(desiredTarget.current);
    } else {
      currentTarget.current.lerp(desiredTarget.current, targetSmooth);
    }

    // Quaternion-based lookAt for smoother rotation interpolation
    const lookAtMatrix = new THREE.Matrix4().lookAt(camera.position, currentTarget.current, new THREE.Vector3(0, 1, 0));
    desiredQuat.current.setFromRotationMatrix(lookAtMatrix);
    
    const quatSmooth = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 20);
    currentQuat.current.slerp(desiredQuat.current, quatSmooth);
    camera.quaternion.copy(currentQuat.current);
  });

  return null;
}
