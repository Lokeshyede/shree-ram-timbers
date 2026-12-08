import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { timelineState } from '../animations/scrollController';
import { interpolateCameraAndAtmosphere } from '../animations/transformationTimeline';

interface CameraControllerProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export function CameraController({
  isMobile,
  reducedMotion,
}: CameraControllerProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0.4, 0.7, 7.6));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.1, 0));
  const currentTarget = useRef(new THREE.Vector3(0, 0.1, 0));

  useFrame((_, delta) => {
    const atmo = interpolateCameraAndAtmosphere(timelineState, isMobile);
    const parallaxScale = reducedMotion || isMobile ? 0 : 0.28;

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

    const smooth = reducedMotion ? 1 : Math.min(1, delta * 5.2);
    camera.position.lerp(desiredPos.current, smooth);
    currentTarget.current.lerp(desiredTarget.current, smooth);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
