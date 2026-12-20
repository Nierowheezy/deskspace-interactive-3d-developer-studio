import { OrbitControls } from '@react-three/drei';
import { FirstPersonControls } from './FirstPersonControls';
import { useCameraController } from './useCameraController';
import { useStudioStore } from '../../store/useStudioStore';

export function CameraRig({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const roomScale = useStudioStore((s) => s.roomScale);
  const {
    orbitRef,
    orbitEnabled,
    enableDamping,
    isFirstPerson,
    roomBounds,
    obstacles,
  } = useCameraController({ isSoftwareGl });

  if (isFirstPerson) {
    return (
      <FirstPersonControls
        roomBounds={roomBounds}
        obstacles={obstacles}
      />
    );
  }

  return (
    <OrbitControls
      ref={orbitRef}
      makeDefault
      enabled={orbitEnabled}
      enableDamping={enableDamping}
      dampingFactor={0.07}
      target={[0, 0.96, -0.22]}
      minDistance={0.65}
      maxDistance={4.3 * (0.25 + 0.75 * roomScale)}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.05}
      minAzimuthAngle={-Math.PI * 0.72}
      maxAzimuthAngle={Math.PI * 0.72}
    />
  );
}
