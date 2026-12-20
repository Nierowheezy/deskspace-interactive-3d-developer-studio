import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, Physics, RapierRigidBody, RigidBody } from '@react-three/rapier';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';
import { getRoomDimensions } from './roomBounds';

function clampBodyInsideRoom(
  body: RapierRigidBody | null,
  halfW: number,
  frontZ: number,
  backZ: number,
  height: number,
  margin = 0.14,
) {
  if (!body) return;
  const t = body.translation();
  const minX = -(halfW - margin);
  const maxX = halfW - margin;
  const minZ = frontZ + margin;
  const maxZ = backZ - margin;
  const maxY = height - margin;

  const clampedX = Math.max(minX, Math.min(maxX, t.x));
  const clampedZ = Math.max(minZ, Math.min(maxZ, t.z));
  const clampedY = Math.max(0.04, Math.min(maxY, t.y));

  if (clampedX !== t.x || clampedY !== t.y || clampedZ !== t.z) {
    body.setTranslation({ x: clampedX, y: clampedY, z: clampedZ }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  }
  body.wakeUp();
}

function InteractivePhysicsProps() {
  const cubeRef = useRef<RapierRigidBody>(null);
  const prismRef = useRef<RapierRigidBody>(null);
  const floorOrbRef = useRef<RapierRigidBody>(null);

  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const roomScale = useStudioStore((s) => s.roomScale);

  const dims = useMemo(() => getRoomDimensions(roomScale), [roomScale]);

  // Recalibrate dynamic rigid bodies whenever room scale changes so props wake & remain inside bounds
  useEffect(() => {
    clampBodyInsideRoom(cubeRef.current, dims.halfW, dims.frontZ, dims.backZ, dims.height, 0.08);
    clampBodyInsideRoom(prismRef.current, dims.halfW, dims.frontZ, dims.backZ, dims.height, 0.08);
    clampBodyInsideRoom(floorOrbRef.current, dims.halfW, dims.frontZ, dims.backZ, dims.height, 0.18);
  }, [dims.halfW, dims.frontZ, dims.backZ, dims.height]);

  const nudgeBody = (body: RapierRigidBody | null, lateral = 0.04, upward = 0.09) => {
    if (!body) return;
    body.applyImpulse(
      {
        x: (Math.random() - 0.5) * lateral,
        y: upward,
        z: (Math.random() - 0.5) * lateral,
      },
      true,
    );
    body.applyTorqueImpulse({ x: 0.008, y: 0.012, z: 0.008 }, true);
    studioAudio.playSwitchClick(soundEnabled, true);
  };

  const boundaryKey = `room-bounds-${dims.scale.toFixed(2)}`;
  const halfWallY = dims.height / 2;
  const halfDepth = dims.depth / 2;

  return (
    <>
      {/* Recalibrated Static Rapier Physics Room, Desk & Furniture Colliders */}
      <RigidBody key={boundaryKey} type="fixed" colliders={false}>
        {/* Floor & Ceiling Boundaries */}
        <CuboidCollider
          args={[dims.halfW, 0.05, halfDepth]}
          position={[0, -0.05, dims.centerZ]}
          friction={0.75}
          restitution={0.25}
        />
        <CuboidCollider
          args={[dims.halfW, 0.05, halfDepth]}
          position={[0, dims.height + 0.05, dims.centerZ]}
        />

        {/* Four Outer Studio Wall Colliders */}
        <CuboidCollider
          args={[0.05, halfWallY, halfDepth]}
          position={[-(dims.halfW + 0.05), halfWallY, dims.centerZ]}
          restitution={0.45}
        />
        <CuboidCollider
          args={[0.05, halfWallY, halfDepth]}
          position={[dims.halfW + 0.05, halfWallY, dims.centerZ]}
          restitution={0.45}
        />
        <CuboidCollider
          args={[dims.halfW, halfWallY, 0.07]}
          position={[0, halfWallY, dims.frontZ - 0.07]}
          restitution={0.45}
        />
        <CuboidCollider
          args={[dims.halfW, halfWallY, 0.05]}
          position={[0, halfWallY, dims.backZ + 0.05]}
          restitution={0.45}
        />

        {/* Dynamic Furniture Boundaries matching scaled room coordinates */}
        <CuboidCollider
          args={[0.24, 0.285, 0.875]}
          position={[dims.leftCredenzaX, 0.285, -0.05]}
        />
        <CuboidCollider
          args={[0.19, 1.15, 0.86]}
          position={[dims.rightShelfX, 1.15, -0.15]}
        />
        {dims.scale >= 1.2 && (
          <CuboidCollider
            args={[0.44, 0.35, 0.93]}
            position={[-(dims.halfW - 0.55), 0.35, dims.backZ - 1.05]}
          />
        )}

        {/* Central Developer Desk Top & Low Rim Barriers */}
        <CuboidCollider args={[1.0, 0.02, 0.425]} position={[0, 0.73, 0]} />
        <CuboidCollider args={[1.0, 0.08, 0.01]} position={[0, 0.81, -0.43]} />
        <CuboidCollider args={[1.0, 0.08, 0.01]} position={[0, 0.81, 0.43]} />
        <CuboidCollider args={[0.01, 0.08, 0.43]} position={[-1.0, 0.81, 0]} />
        <CuboidCollider args={[0.01, 0.08, 0.43]} position={[1.0, 0.81, 0]} />
      </RigidBody>

      {/* Machined Brass Architectural Calibration Cube */}
      <RigidBody
        ref={cubeRef}
        position={[0.68, 0.82, 0.27]}
        restitution={0.35}
        friction={0.7}
      >
        <mesh
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            nudgeBody(cubeRef.current);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            setHoveredTarget({
              id: 'brass-cube',
              label: 'Machined Brass Fidget Cube',
              hint: 'Click to toss (Rapier rigid-body physics)',
            });
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setHoveredTarget(null);
          }}
        >
          <boxGeometry args={[0.042, 0.042, 0.042]} />
          <meshStandardMaterial color="#c49a6c" metalness={0.86} roughness={0.24} />
        </mesh>
      </RigidBody>

      {/* Brushed Steel Geometric Dodecahedron Paperweight */}
      <RigidBody
        ref={prismRef}
        position={[-0.36, 0.82, -0.14]}
        restitution={0.4}
        friction={0.6}
      >
        <mesh
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            nudgeBody(prismRef.current);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            setHoveredTarget({
              id: 'steel-poly',
              label: 'Geometric Steel Paperweight',
              hint: 'Click to nudge (Rapier physics)',
            });
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setHoveredTarget(null);
          }}
        >
          <dodecahedronGeometry args={[0.026, 0]} />
          <meshStandardMaterial color="#9aa2ad" metalness={0.88} roughness={0.22} />
        </mesh>
      </RigidBody>

      {/* Floor Studio Balance Orb — rolls across the floor & rebounds off recalibrated room walls */}
      <RigidBody
        ref={floorOrbRef}
        colliders="ball"
        position={[1.38, 0.14, 1.18]}
        restitution={0.62}
        friction={0.45}
        linearDamping={0.4}
        angularDamping={0.45}
      >
        <mesh
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            nudgeBody(floorOrbRef.current, 0.36, 0.14);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            setHoveredTarget({
              id: 'studio-orb',
              label: 'Architectural Studio Sphere',
              hint: 'Click to roll across calibrated floor & wall physics bounds',
            });
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setHoveredTarget(null);
          }}
        >
          <sphereGeometry args={[0.085, 24, 24]} />
          <meshStandardMaterial color="#b98352" metalness={0.55} roughness={0.32} />
        </mesh>
      </RigidBody>
    </>
  );
}

export function PhysicsProps() {
  return (
    <Physics gravity={[0, -9.81, 0]}>
      <InteractivePhysicsProps />
    </Physics>
  );
}
