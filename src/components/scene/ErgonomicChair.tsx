import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';

export function ErgonomicChair() {
  const chairRotationY = useStudioStore((s) => s.chairRotationY);
  const chairRecline = useStudioStore((s) => s.chairRecline);
  const characterPose = useStudioStore((s) => s.characterPose);
  const cycleChairState = useStudioStore((s) => s.cycleChairState);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);

  const chairSwivelRef = useRef<THREE.Group>(null);
  const backrestRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (chairSwivelRef.current) {
      const targetRot =
        characterPose === 'standing' || characterPose === 'break'
          ? chairRotationY + 0.35
          : chairRotationY;
      chairSwivelRef.current.rotation.y = THREE.MathUtils.damp(
        chairSwivelRef.current.rotation.y,
        targetRot,
        6,
        delta,
      );
      const targetZ =
        characterPose === 'standing' || characterPose === 'break' ? 0.92 : 0.62;
      chairSwivelRef.current.position.z = THREE.MathUtils.damp(
        chairSwivelRef.current.position.z,
        targetZ,
        5,
        delta,
      );
    }

    if (backrestRef.current) {
      backrestRef.current.rotation.x = THREE.MathUtils.damp(
        backrestRef.current.rotation.x,
        -chairRecline,
        6,
        delta,
      );
    }
  });

  const fiveArms = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);

  return (
    <group
      ref={chairSwivelRef}
      position={[0, 0, 0.62]}
      rotation={[0, Math.PI, 0]}
      onClick={(e) => {
        e.stopPropagation();
        cycleChairState();
        studioAudio.playSwitchClick(soundEnabled, true);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHoveredTarget({
          id: 'ergonomic-chair',
          label: 'Ergonomic Studio Chair',
          hint: 'Click to sit, recline, or stand up',
        });
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHoveredTarget(null);
      }}
    >
      {/* 5-Star Cast Aluminum Base & Dual-Wheel Casters */}
      {fiveArms.map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.068, 0.155]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.028, 0.022, 0.31]} />
            <meshStandardMaterial color="#2c3038" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.026, 0.295]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.028, 14]} />
            <meshStandardMaterial color="#181a1f" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Central Pneumatic Gas Cylinder */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.028, 0.34, 16]} />
        <meshStandardMaterial color="#191c21" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Under-seat Tilt Mechanism Housing */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.18, 0.05, 0.22]} />
        <meshStandardMaterial color="#1d2026" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Contoured Seat Cushion */}
      <mesh position={[0, 0.465, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.48, 0.055, 0.46]} />
        <meshStandardMaterial color="#23272e" roughness={0.85} />
      </mesh>

      {/* 4D Adjustable Armrests */}
      {[-0.275, 0.275].map((xArm, idx) => (
        <group key={idx} position={[xArm, 0.46, 0.02]}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <boxGeometry args={[0.026, 0.18, 0.036]} />
            <meshStandardMaterial color="#2c3038" metalness={0.78} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.185, 0.02]} castShadow>
            <boxGeometry args={[0.075, 0.022, 0.23]} />
            <meshStandardMaterial color="#1c1f24" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Articulated Lumbar Backrest */}
      <group ref={backrestRef} position={[0, 0.45, -0.22]}>
        {/* Aluminum Spine Frame */}
        <mesh position={[0, 0.26, -0.02]} castShadow>
          <boxGeometry args={[0.07, 0.54, 0.026]} />
          <meshStandardMaterial color="#2c3038" metalness={0.82} roughness={0.28} />
        </mesh>
        {/* Outer perimeter frame */}
        <mesh position={[0, 0.36, 0.005]} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.52, 0.028]} />
          <meshStandardMaterial color="#22262d" roughness={0.78} />
        </mesh>
        {/* Breathable woven backrest mesh pad */}
        <mesh position={[0, 0.36, 0.018]}>
          <boxGeometry args={[0.40, 0.46, 0.012]} />
          <meshStandardMaterial color="#2f353f" roughness={0.92} />
        </mesh>
        {/* Sculpted Headrest */}
        <mesh position={[0, 0.69, 0.025]} rotation={[0.16, 0, 0]} castShadow>
          <boxGeometry args={[0.25, 0.12, 0.038]} />
          <meshStandardMaterial color="#23272e" roughness={0.84} />
        </mesh>
      </group>
    </group>
  );
}
