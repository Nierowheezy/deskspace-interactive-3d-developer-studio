import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CameraMode,
  CinematicStop,
  useStudioStore,
} from '../../store/useStudioStore';
import {
  DEFAULT_ROOM_BOUNDS,
  DEFAULT_ROOM_OBSTACLES,
  ObstacleBox,
  RoomBounds,
  getRoomBounds,
  getRoomObstacles,
} from './roomBounds';

export { DEFAULT_ROOM_BOUNDS, DEFAULT_ROOM_OBSTACLES };
export type { ObstacleBox, RoomBounds };

const CINEMATIC_WAYPOINTS: Record<
  CinematicStop,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [2.35, 1.85, 2.45], target: [0, 0.95, -0.25] },
  workstation: { pos: [1.18, 1.42, 1.25], target: [0, 0.95, -0.18] },
  keyboard: { pos: [-0.28, 1.06, 0.56], target: [-0.02, 0.77, 0.16] },
  monitor: { pos: [0.08, 1.18, 0.62], target: [0.06, 1.12, -0.24] },
  character: { pos: [-1.15, 1.38, 1.48], target: [0, 1.05, 0.52] },
  window: { pos: [-1.45, 1.55, 0.55], target: [0.15, 1.35, -3.2] },
};

const CINEMATIC_ORDER: CinematicStop[] = [
  'overview',
  'workstation',
  'keyboard',
  'monitor',
  'character',
  'window',
];

export interface UseCameraControllerOptions {
  isSoftwareGl?: boolean;
  roomBounds?: RoomBounds;
  obstacles?: ObstacleBox[];
}

export function useCameraController(options: UseCameraControllerOptions = {}) {
  const roomScale = useStudioStore((s) => s.roomScale);

  const dynamicBounds = useMemo(() => getRoomBounds(roomScale), [roomScale]);
  const dynamicObstacles = useMemo(() => getRoomObstacles(roomScale), [roomScale]);

  const {
    isSoftwareGl = false,
    roomBounds = dynamicBounds,
    obstacles = dynamicObstacles,
  } = options;

  const { camera } = useThree();
  const orbitRef = useRef<OrbitControlsImpl>(null);

  const cameraMode = useStudioStore((s) => s.cameraMode);
  const cinematicStop = useStudioStore((s) => s.cinematicStop);
  const cameraFocus = useStudioStore((s) => s.cameraFocus);
  const isDraggingProp = useStudioStore((s) => s.isDraggingProp);
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setCameraMode = useStudioStore((s) => s.setCameraMode);
  const setCinematicStop = useStudioStore((s) => s.setCinematicStop);
  const clearCameraFocus = useStudioStore((s) => s.clearCameraFocus);

  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const cinematicTimerRef = useRef(0);

  const toggleMode = useCallback(() => {
    const next: CameraMode =
      cameraMode === 'first-person' ? 'orbit' : 'first-person';
    if (next === 'orbit' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    setCameraMode(next);
  }, [cameraMode, setCameraMode]);

  // Reset OrbitControls target cleanly when switching back to orbit mode
  useEffect(() => {
    if (cameraMode === 'orbit' && orbitRef.current) {
      orbitRef.current.update();
    }
  }, [cameraMode]);

  // Cancel scripted focus glide if user starts manual OrbitControls drag
  useEffect(() => {
    const controls = orbitRef.current;
    if (!controls) return;
    const handleStart = () => {
      if (cameraFocus) clearCameraFocus();
    };
    controls.addEventListener('start', handleStart);
    return () => {
      controls.removeEventListener('start', handleStart);
    };
  }, [cameraFocus, clearCameraFocus]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (cameraMode === 'orbit') {
      if (cameraFocus && orbitRef.current) {
        posVec.set(...cameraFocus.position);
        targetVec.set(...cameraFocus.target);
        const alpha = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(posVec, alpha);
        orbitRef.current.target.lerp(targetVec, alpha);
        orbitRef.current.update();
        if (
          camera.position.distanceTo(posVec) < 0.025 &&
          orbitRef.current.target.distanceTo(targetVec) < 0.025
        ) {
          clearCameraFocus();
        }
      }

      // Clamp Orbit camera inside room walls & ceiling/floor bounds
      camera.position.x = THREE.MathUtils.clamp(
        camera.position.x,
        roomBounds.minX,
        roomBounds.maxX,
      );
      camera.position.y = THREE.MathUtils.clamp(
        camera.position.y,
        roomBounds.minY,
        roomBounds.maxY,
      );
      camera.position.z = THREE.MathUtils.clamp(
        camera.position.z,
        roomBounds.minZ,
        roomBounds.maxZ,
      );
      return;
    }

    if (cameraMode === 'cinematic') {
      const wp = CINEMATIC_WAYPOINTS[cinematicStop];
      posVec.set(...wp.pos);
      targetVec.set(...wp.target);
      const alpha = 1 - Math.exp(-2.1 * delta);
      camera.position.lerp(posVec, alpha);
      if (orbitRef.current) {
        orbitRef.current.target.lerp(targetVec, alpha);
        orbitRef.current.update();
      } else {
        camera.lookAt(targetVec);
      }

      cinematicTimerRef.current += delta;
      if (cinematicTimerRef.current > 4.8) {
        cinematicTimerRef.current = 0;
        const nextIdx =
          (CINEMATIC_ORDER.indexOf(cinematicStop) + 1) % CINEMATIC_ORDER.length;
        setCinematicStop(CINEMATIC_ORDER[nextIdx]);
      }
    }
  });

  return {
    cameraMode,
    setCameraMode,
    toggleMode,
    roomBounds,
    obstacles,
    orbitRef,
    orbitEnabled:
      !isDraggingProp && cameraMode === 'orbit' && activeWorkspace === 'none',
    enableDamping: !isSoftwareGl,
    isFirstPerson: cameraMode === 'first-person',
    isOrbit: cameraMode === 'orbit',
  };
}
