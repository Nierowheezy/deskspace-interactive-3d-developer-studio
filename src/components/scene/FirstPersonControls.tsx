import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import type { PointerLockControls as PointerLockControlsImpl } from 'three-stdlib';
import { useStudioStore } from '../../store/useStudioStore';
import {
  DEFAULT_ROOM_BOUNDS,
  DEFAULT_ROOM_OBSTACLES,
  ObstacleBox,
  RoomBounds,
} from './roomBounds';

export interface UseFirstPersonControlsOptions {
  enabled?: boolean;
  roomBounds?: RoomBounds;
  obstacles?: ObstacleBox[];
  eyeHeight?: number;
  moveSpeed?: number;
  onExitFirstPerson?: () => void;
}

/**
 * Hook encapsulating WASD + Arrow-key + Q/E + WalkPad first-person movement,
 * PointerLockControls lifecycle, fallback drag-look (for embedded iframes),
 * and room/furniture AABB boundary collision detection with smooth wall sliding.
 */
export function useFirstPersonControls(
  options: UseFirstPersonControlsOptions = {},
) {
  const {
    enabled = true,
    roomBounds = DEFAULT_ROOM_BOUNDS,
    obstacles = DEFAULT_ROOM_OBSTACLES,
    eyeHeight = 1.6,
    moveSpeed = 2.5,
    onExitFirstPerson,
  } = options;

  const { camera, gl } = useThree();
  const controlsRef = useRef<PointerLockControlsImpl | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const velocityRef = useRef(new THREE.Vector3());
  const dragLookRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const lookEuler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);

  const isBlocked = useCallback(
    (x: number, z: number) => {
      if (
        x < roomBounds.minX ||
        x > roomBounds.maxX ||
        z < roomBounds.minZ ||
        z > roomBounds.maxZ
      ) {
        return true;
      }
      return obstacles.some(
        (b) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ,
      );
    },
    [obstacles, roomBounds],
  );

  // Place camera in clear studio walkway on entering first-person mode
  useEffect(() => {
    if (!enabled) {
      keysRef.current = {};
      velocityRef.current.set(0, 0, 0);
      dragLookRef.current.dragging = false;
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
      return;
    }

    // Blur any HUD button that triggered Walk mode so WASD goes directly to window
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const clampedX = THREE.MathUtils.clamp(
      camera.position.x,
      roomBounds.minX + 0.15,
      roomBounds.maxX - 0.15,
    );
    const clampedZ = THREE.MathUtils.clamp(
      camera.position.z,
      roomBounds.minZ + 0.15,
      roomBounds.maxZ - 0.15,
    );

    // Avoid spawning directly behind the desk chair where forward motion hits the chair
    const tooCloseToChair =
      Math.abs(clampedX) < 0.75 && clampedZ > 0.2 && clampedZ < 1.38;

    if (isBlocked(clampedX, clampedZ) || tooCloseToChair) {
      camera.position.set(1.48, eyeHeight, 1.85);
      camera.lookAt(0, 1.32, -0.25);
    } else {
      camera.position.set(clampedX, eyeHeight, clampedZ);
      // Level steep downward orbit pitches so walking feels natural
      lookEuler.setFromQuaternion(camera.quaternion, 'YXZ');
      lookEuler.x = THREE.MathUtils.clamp(lookEuler.x, -0.35, 0.25);
      lookEuler.z = 0;
      camera.quaternion.setFromEuler(lookEuler);
    }

    velocityRef.current.set(0, 0, 0);
  }, [camera, enabled, eyeHeight, gl.domElement, isBlocked, lookEuler, roomBounds]);

  // Keyboard (WASD / Arrows / Q-E / Escape) + Drag-look listeners
  useEffect(() => {
    if (!enabled) return;

    const setKeyState = (e: KeyboardEvent, pressed: boolean) => {
      keysRef.current[e.code] = pressed;
      const lower = e.key.toLowerCase();
      if (lower) {
        keysRef.current[`key_${lower}`] = pressed;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (document.pointerLockElement) {
          document.exitPointerLock?.();
        }
        onExitFirstPerson?.();
        return;
      }

      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }

      setKeyState(e, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setKeyState(e, false);
    };

    const onWindowBlur = () => {
      keysRef.current = {};
      dragLookRef.current.dragging = false;
    };

    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (document.pointerLockElement === dom) return;
      if (e.button !== 0) return;
      dragLookRef.current.dragging = true;
      dragLookRef.current.lastX = e.clientX;
      dragLookRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (document.pointerLockElement === dom) return;
      if (!dragLookRef.current.dragging) return;

      const dx = e.clientX - dragLookRef.current.lastX;
      const dy = e.clientY - dragLookRef.current.lastY;
      dragLookRef.current.lastX = e.clientX;
      dragLookRef.current.lastY = e.clientY;

      lookEuler.setFromQuaternion(camera.quaternion, 'YXZ');
      lookEuler.y -= dx * 0.004;
      lookEuler.x = THREE.MathUtils.clamp(
        lookEuler.x - dy * 0.004,
        -Math.PI / 2 + 0.15,
        Math.PI / 2 - 0.15,
      );
      lookEuler.z = 0;
      camera.quaternion.setFromEuler(lookEuler);
    };

    const onPointerUp = () => {
      dragLookRef.current.dragging = false;
    };

    const onPointerLockError = () => {
      // Silently recover to drag-look if embedded iframe restricts pointer lock
      dragLookRef.current.dragging = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointerlockerror', onPointerLockError);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerlockerror', onPointerLockError);
    };
  }, [camera, enabled, gl.domElement, lookEuler, onExitFirstPerson]);

  useFrame((_, rawDelta) => {
    if (!enabled) return;
    const delta = Math.min(rawDelta, 0.05);
    const walkPad = useStudioStore.getState().walkPad;

    const keyForward =
      (keysRef.current['KeyW'] ||
      keysRef.current['key_w'] ||
      keysRef.current['ArrowUp']
        ? 1
        : 0) -
      (keysRef.current['KeyS'] ||
      keysRef.current['key_s'] ||
      keysRef.current['ArrowDown']
        ? 1
        : 0);

    const keyRight =
      (keysRef.current['KeyD'] ||
      keysRef.current['key_d'] ||
      keysRef.current['ArrowRight']
        ? 1
        : 0) -
      (keysRef.current['KeyA'] ||
      keysRef.current['key_a'] ||
      keysRef.current['ArrowLeft']
        ? 1
        : 0);

    const keyTurn =
      (keysRef.current['KeyQ'] || keysRef.current['key_q'] ? 1 : 0) -
      (keysRef.current['KeyE'] || keysRef.current['key_e'] ? 1 : 0);

    const moveZ = THREE.MathUtils.clamp(keyForward + walkPad.forward, -1, 1);
    const moveX = THREE.MathUtils.clamp(keyRight + walkPad.right, -1, 1);
    const turnYaw = THREE.MathUtils.clamp(keyTurn + walkPad.turn, -1, 1);

    if (turnYaw !== 0 && document.pointerLockElement !== gl.domElement) {
      lookEuler.setFromQuaternion(camera.quaternion, 'YXZ');
      lookEuler.y += turnYaw * 1.9 * delta;
      lookEuler.z = 0;
      camera.quaternion.setFromEuler(lookEuler);
    }

    // Horizontal forward & strafe basis derived from camera orientation
    camera.getWorldDirection(forwardVec);
    forwardVec.y = 0;
    if (forwardVec.lengthSq() > 1e-6) {
      forwardVec.normalize();
    } else {
      forwardVec.set(0, 0, -1);
    }
    rightVec.crossVectors(forwardVec, upVec).normalize();

    const inputLen = Math.hypot(moveX, moveZ);
    const nx = inputLen > 1 ? moveX / inputLen : moveX;
    const nz = inputLen > 1 ? moveZ / inputLen : moveZ;

    const desiredVx = (forwardVec.x * nz + rightVec.x * nx) * moveSpeed;
    const desiredVz = (forwardVec.z * nz + rightVec.z * nx) * moveSpeed;

    const damping = 1 - Math.exp(-12 * delta);
    velocityRef.current.x = THREE.MathUtils.lerp(
      velocityRef.current.x,
      desiredVx,
      damping,
    );
    velocityRef.current.z = THREE.MathUtils.lerp(
      velocityRef.current.z,
      desiredVz,
      damping,
    );

    const nextX = camera.position.x + velocityRef.current.x * delta;
    if (!isBlocked(nextX, camera.position.z)) {
      camera.position.x = nextX;
    } else {
      velocityRef.current.x = 0;
    }

    const nextZ = camera.position.z + velocityRef.current.z * delta;
    if (!isBlocked(camera.position.x, nextZ)) {
      camera.position.z = nextZ;
    } else {
      velocityRef.current.z = 0;
    }

    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      eyeHeight,
      10,
      delta,
    );
  });

  return {
    controlsRef,
    isBlocked,
  };
}

export interface FirstPersonControlsProps {
  roomBounds?: RoomBounds;
  obstacles?: ObstacleBox[];
  eyeHeight?: number;
  moveSpeed?: number;
}

export function FirstPersonControls({
  roomBounds = DEFAULT_ROOM_BOUNDS,
  obstacles = DEFAULT_ROOM_OBSTACLES,
  eyeHeight = 1.6,
  moveSpeed = 2.5,
}: FirstPersonControlsProps) {
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setCameraMode = useStudioStore((s) => s.setCameraMode);

  const enabled = activeWorkspace === 'none';

  const handleExit = useCallback(() => {
    setCameraMode('orbit');
  }, [setCameraMode]);

  const { controlsRef } = useFirstPersonControls({
    enabled,
    roomBounds,
    obstacles,
    eyeHeight,
    moveSpeed,
    onExitFirstPerson: handleExit,
  });

  return (
    <PointerLockControls
      ref={controlsRef}
      makeDefault
      enabled={enabled}
      selector="#fp-lock-btn"
    />
  );
}
