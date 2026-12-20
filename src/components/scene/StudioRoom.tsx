import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useLoader } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { PORTFOLIO_CONFIG, StudioBook } from '../../config/portfolioConfig';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';
import {
  createFeltTexture,
  createNamePortraitTexture,
  createPlasterTexture,
  createWallClockFaceTexture,
  createWoodTexture,
} from '../../three/proceduralTextures';
import { getRoomDimensions } from './roomBounds';

const WALL_ART_1 = '/src/assets/images/studio_wall_art_arch_1795088389057.jpg';
const WALL_ART_2 = '/src/assets/images/studio_wall_art_forms_1795088389003.jpg';

function WallArtFrame({
  imageUrl,
  position,
  rotation,
  label,
}: {
  imageUrl: string;
  position: [number, number, number];
  rotation: [number, number, number];
  label: string;
}) {
  const texture = useLoader(THREE.TextureLoader, imageUrl);
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  return (
    <group position={position} rotation={rotation}>
      {/* Walnut outer frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.94, 0.035]} />
        <meshStandardMaterial color="#3c2a1e" roughness={0.55} metalness={0.05} />
      </mesh>
      {/* Off-white archival mat */}
      <mesh position={[0, 0, 0.018]}>
        <boxGeometry args={[0.66, 0.88, 0.004]} />
        <meshStandardMaterial color="#f2efe9" roughness={0.9} />
      </mesh>
      {/* Print */}
      <mesh position={[0, 0, 0.022]} name={label}>
        <planeGeometry args={[0.52, 0.7]} />
        <meshStandardMaterial map={texture} roughness={0.75} metalness={0.0} />
      </mesh>
    </group>
  );
}

function NamePortraitFrame({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);
  const portraitTex = useMemo(() => createNamePortraitTexture(), []);

  useEffect(() => {
    return () => {
      portraitTex.dispose();
    };
  }, [portraitTex]);

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        setActiveWorkspace('about');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHoveredTarget({
          id: 'name-portrait',
          label: 'Olabode Olaniyi David — Portrait',
          hint: 'Click to view developer profile, poses & CV',
        });
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHoveredTarget(null);
      }}
    >
      {/* Walnut gallery outer frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.84, 1.1, 0.04]} />
        <meshStandardMaterial color="#3c2a1e" roughness={0.5} metalness={0.06} />
      </mesh>
      {/* Off-white archival mat */}
      <mesh position={[0, 0, 0.021]}>
        <boxGeometry args={[0.76, 1.02, 0.004]} />
        <meshStandardMaterial color="#f2efe9" roughness={0.88} />
      </mesh>
      {/* High-resolution Name Portrait Canvas */}
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[0.68, 0.92]} />
        <meshStandardMaterial map={portraitTex} roughness={0.68} metalness={0.02} />
      </mesh>
      {/* Brushed brass gallery nameplate accent on lower frame */}
      <mesh position={[0, -0.515, 0.024]}>
        <boxGeometry args={[0.24, 0.024, 0.006]} />
        <meshStandardMaterial color="#c99b5b" metalness={0.88} roughness={0.22} />
      </mesh>
    </group>
  );
}

function getLagosTimeParts(): { hours: number; minutes: number; seconds: number; ms: number } {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const second = Number(parts.find((p) => p.type === 'second')?.value ?? '0');
  return {
    hours: hour % 12,
    minutes: minute,
    seconds: second,
    ms: now.getMilliseconds(),
  };
}

function StudioWallClock({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const focusCamera = useStudioStore((s) => s.focusCamera);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);

  const hourHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);
  const secondHandRef = useRef<THREE.Group>(null);
  const dialTex = useMemo(() => createWallClockFaceTexture(), []);

  useEffect(() => {
    return () => {
      dialTex.dispose();
    };
  }, [dialTex]);

  useFrame(() => {
    const { hours, minutes, seconds } = getLagosTimeParts();
    const secAngle = -(seconds / 60) * Math.PI * 2;
    const minAngle = -((minutes + seconds / 60) / 60) * Math.PI * 2;
    const hourAngle = -((hours + minutes / 60) / 12) * Math.PI * 2;

    if (secondHandRef.current) secondHandRef.current.rotation.z = secAngle;
    if (minuteHandRef.current) minuteHandRef.current.rotation.z = minAngle;
    if (hourHandRef.current) hourHandRef.current.rotation.z = hourAngle;
  });

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        focusCamera(
          [position[0] + 0.52, position[1] - 0.05, position[2] + 1.4],
          [position[0], position[1], position[2]],
        );
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        const { hours, minutes, seconds } = getLagosTimeParts();
        const pad = (n: number) => String(n).padStart(2, '0');
        const nowHr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Africa/Lagos',
          hour: '2-digit',
          hour12: false,
        }).format(new Date());
        setHoveredTarget({
          id: 'wall-clock',
          label: `Studio Wall Clock · ${nowHr}:${pad(minutes)}:${pad(seconds)} WAT`,
          hint: 'Lagos Time (UTC + 1) · Click to inspect clock',
        });
        void hours;
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHoveredTarget(null);
      }}
    >
      {/* Cylindrical anodized dark aluminum housing */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.042, 40]} />
        <meshStandardMaterial color="#1f232a" metalness={0.78} roughness={0.28} />
      </mesh>
      {/* Brushed inner bezel ring */}
      <mesh position={[0, 0, 0.018]}>
        <torusGeometry args={[0.23, 0.012, 16, 48]} />
        <meshStandardMaterial color="#2b303a" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Recessed porcelain clock dial face */}
      <mesh position={[0, 0, 0.015]}>
        <circleGeometry args={[0.224, 48]} />
        <meshStandardMaterial map={dialTex} roughness={0.62} metalness={0.02} />
      </mesh>

      {/* Hour Hand */}
      <group ref={hourHandRef} position={[0, 0, 0.021]}>
        <mesh position={[0, 0.056, 0]}>
          <boxGeometry args={[0.011, 0.118, 0.003]} />
          <meshStandardMaterial color="#181b20" metalness={0.65} roughness={0.3} />
        </mesh>
      </group>

      {/* Minute Hand */}
      <group ref={minuteHandRef} position={[0, 0, 0.024]}>
        <mesh position={[0, 0.082, 0]}>
          <boxGeometry args={[0.0075, 0.168, 0.003]} />
          <meshStandardMaterial color="#181b20" metalness={0.65} roughness={0.3} />
        </mesh>
      </group>

      {/* Sweep Second Hand */}
      <group ref={secondHandRef} position={[0, 0, 0.027]}>
        <mesh position={[0, 0.072, 0]}>
          <boxGeometry args={[0.003, 0.185, 0.002]} />
          <meshStandardMaterial color="#c9843b" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>

      {/* Center brushed brass pinion cap */}
      <mesh position={[0, 0, 0.029]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.011, 0.011, 0.006, 18]} />
        <meshStandardMaterial color="#c99b5b" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Protective crystal glass lens */}
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[0.226, 48]} />
        <meshPhysicalMaterial
          color="#eef5fc"
          transparent
          opacity={0.12}
          roughness={0.05}
          metalness={0.05}
          reflectivity={0.9}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ExteriorEnvironment({ frontZ, width }: { frontZ: number; width: number }) {
  const weather = useStudioStore((s) => s.weather);
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const rainData = useMemo(() => {
    const count = 280;
    const arr: { x: number; y: number; z: number; speed: number }[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: -6 + ((i * 37) % 120) / 10,
        y: ((i * 53) % 65) / 10,
        z: -2.6 - ((i * 19) % 50) / 10,
        speed: 6.5 + (i % 5) * 0.85,
      });
    }
    return arr;
  }, []);

  useEffect(() => {
    if (rainRef.current) {
      rainRef.current.frustumCulled = false;
    }
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!rainRef.current || weather !== 'rain') return;
    rainData.forEach((drop, idx) => {
      drop.y -= drop.speed * delta;
      if (drop.y < -0.5) drop.y = 5.8;
      dummy.position.set(drop.x, drop.y, drop.z);
      dummy.rotation.set(0, 0, 0.08);
      dummy.updateMatrix();
      rainRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    rainRef.current.instanceMatrix.needsUpdate = true;
  });

  // Architectural skyline silhouettes outside the studio window
  const buildings = useMemo(
    () => [
      { x: -12, z: -18, w: 4.5, h: 11, d: 4.2, color: '#2b323d' },
      { x: -6.5, z: -22, w: 5.2, h: 16, d: 4.8, color: '#232933' },
      { x: 0.5, z: -26, w: 6.4, h: 20, d: 5.5, color: '#1f252e' },
      { x: 7.5, z: -20, w: 4.8, h: 14, d: 4.6, color: '#272e38' },
      { x: 13.5, z: -17, w: 5.0, h: 10, d: 4.0, color: '#2d3540' },
      { x: -16, z: -28, w: 6.0, h: 19, d: 5.0, color: '#1c212a' },
      { x: 18, z: -25, w: 5.5, h: 17, d: 5.0, color: '#202630' },
    ],
    [],
  );

  // Balcony & courtyard trees outside window
  const trees = useMemo(
    () => [
      { x: -3.2, z: -4.8, scale: 1.0 },
      { x: 2.8, z: -5.4, scale: 1.15 },
      { x: -0.4, z: -7.5, scale: 1.3 },
    ],
    [],
  );

  const terraceWidth = Math.max(12, width + 4);
  const terraceCenterZ = frontZ - 2.2;

  return (
    <group>
      {/* Exterior concrete balcony / terrace outside floor-to-ceiling window */}
      <mesh position={[0, -0.05, terraceCenterZ]} receiveShadow>
        <boxGeometry args={[terraceWidth, 0.1, 4.4]} />
        <meshStandardMaterial color="#555a61" roughness={0.85} />
      </mesh>
      {/* Glass terrace railing */}
      <mesh position={[0, 0.55, terraceCenterZ - 1.8]}>
        <boxGeometry args={[terraceWidth - 1.5, 0.04, 0.04]} />
        <meshStandardMaterial color="#1f2328" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Distant Architectural Skyline */}
      {buildings.map((b, idx) => (
        <group key={idx} position={[b.x, b.h / 2 - 4, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} roughness={0.8} metalness={0.15} />
          </mesh>
          {/* Warm evening window grid accent */}
          <mesh position={[0, 1.2, b.d / 2 + 0.02]}>
            <planeGeometry args={[b.w * 0.72, b.h * 0.65]} />
            <meshStandardMaterial
              color="#1b2028"
              emissive="#f5c98c"
              emissiveIntensity={0.08}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Courtyard trees */}
      {trees.map((t, i) => (
        <group key={i} position={[t.x, -0.1, t.z]} scale={t.scale}>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.07, 0.11, 2.2, 8]} />
            <meshStandardMaterial color="#4a382b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.4, 0]}>
            <dodecahedronGeometry args={[0.85, 1]} />
            <meshStandardMaterial color="#3b5239" roughness={0.85} />
          </mesh>
          <mesh position={[0.45, 2.1, 0.2]}>
            <dodecahedronGeometry args={[0.55, 1]} />
            <meshStandardMaterial color="#456042" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Exterior Rain Particles */}
      {weather === 'rain' && (
        <instancedMesh ref={rainRef} args={[undefined, undefined, rainData.length]}>
          <cylinderGeometry args={[0.004, 0.004, 0.24, 4]} />
          <meshBasicMaterial color="#bfd4ea" transparent opacity={0.45} />
        </instancedMesh>
      )}
    </group>
  );
}

function InteractiveBook({
  book,
  position,
  selected,
}: {
  book: StudioBook;
  position: [number, number, number];
  selected: boolean;
}) {
  const openBook = useStudioStore((s) => s.openBook);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);
  const meshRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);

  useFrame((_, rawDelta) => {
    if (!meshRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const targetOffset = hoveredRef.current || selected ? -0.05 : 0;
    meshRef.current.position.x = THREE.MathUtils.damp(
      meshRef.current.position.x,
      position[0] + targetOffset,
      10,
      delta,
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    openBook(book.id);
  };

  return (
    <group
      ref={meshRef}
      position={position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoveredRef.current = true;
        document.body.style.cursor = 'pointer';
        setHoveredTarget({
          id: book.id,
          label: book.title,
          hint: `Click to inspect · ${book.topic}`,
        });
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
        document.body.style.cursor = 'auto';
        setHoveredTarget(null);
      }}
    >
      {/* Book cover & spine */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.19, book.height, book.thickness]} />
        <meshStandardMaterial color={book.spineColor} roughness={0.65} />
      </mesh>
      {/* Paper pages block */}
      <mesh position={[0.008, 0, 0]}>
        <boxGeometry args={[0.175, book.height - 0.012, book.thickness - 0.008]} />
        <meshStandardMaterial color="#ece5d8" roughness={0.9} />
      </mesh>
      {/* Spine band accent */}
      <mesh position={[-0.096, book.height * 0.22, 0]}>
        <boxGeometry args={[0.004, 0.018, book.thickness + 0.001]} />
        <meshStandardMaterial color={book.accentColor} roughness={0.4} metalness={0.35} />
      </mesh>
    </group>
  );
}

function StudioPlant({ position }: { position: [number, number, number] }) {
  const leafAngles = useMemo(
    () => [
      { pos: [0, 0.92, 0] as [number, number, number], rot: [0.35, 0.2, 0.1] as [number, number, number], scale: 1.0 },
      { pos: [0.14, 0.84, 0.08] as [number, number, number], rot: [0.55, 1.4, 0.15] as [number, number, number], scale: 0.92 },
      { pos: [-0.15, 0.88, 0.06] as [number, number, number], rot: [0.5, -1.2, -0.1] as [number, number, number], scale: 0.95 },
      { pos: [0.05, 0.72, -0.15] as [number, number, number], rot: [-0.55, 0.4, 0.1] as [number, number, number], scale: 0.85 },
      { pos: [-0.1, 0.68, -0.12] as [number, number, number], rot: [-0.45, -0.8, -0.1] as [number, number, number], scale: 0.88 },
      { pos: [0.18, 0.62, -0.02] as [number, number, number], rot: [0.2, 1.9, 0.4] as [number, number, number], scale: 0.8 },
    ],
    [],
  );

  return (
    <group position={position}>
      {/* Matte ceramic fluted planter */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.14, 0.4, 24]} />
        <meshStandardMaterial color="#d8d2c7" roughness={0.78} />
      </mesh>
      {/* Soil disc */}
      <mesh position={[0, 0.39, 0]} receiveShadow>
        <cylinderGeometry args={[0.175, 0.175, 0.02, 20]} />
        <meshStandardMaterial color="#2b2119" roughness={0.95} />
      </mesh>
      {/* Main woody stems */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.024, 0.55, 8]} />
        <meshStandardMaterial color="#4e3d2e" roughness={0.85} />
      </mesh>
      <mesh position={[0.06, 0.58, 0.04]} rotation={[0.15, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.01, 0.016, 0.42, 8]} />
        <meshStandardMaterial color="#4e3d2e" roughness={0.85} />
      </mesh>
      {/* Sculpted botanical leaves */}
      {leafAngles.map((leaf, idx) => (
        <group key={idx} position={leaf.pos} rotation={leaf.rot} scale={leaf.scale}>
          <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <sphereGeometry args={[0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#36543b' : '#406346'}
              roughness={0.48}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StudioLoungeCorner({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Walnut Plinth & Sofa Base */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.08, 1.86]} />
        <meshStandardMaterial color="#4a3322" roughness={0.58} />
      </mesh>
      {/* Seat Cushions */}
      <mesh position={[0.04, 0.27, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.18, 1.76]} />
        <meshStandardMaterial color="#cdc6ba" roughness={0.92} />
      </mesh>
      {/* Backrest Cushion */}
      <mesh position={[-0.32, 0.48, 0]} rotation={[0, 0, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.42, 1.78]} />
        <meshStandardMaterial color="#c4bdb1" roughness={0.92} />
      </mesh>
      {/* Armrests */}
      {[-0.84, 0.84].map((zArm, i) => (
        <mesh key={i} position={[0, 0.36, zArm]} castShadow receiveShadow>
          <boxGeometry args={[0.86, 0.34, 0.12]} />
          <meshStandardMaterial color="#beb6aa" roughness={0.9} />
        </mesh>
      ))}
      {/* Low Walnut Side Table */}
      <mesh position={[0.85, 0.36, -0.55]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.03, 24]} />
        <meshStandardMaterial color="#4e3624" roughness={0.5} />
      </mesh>
      <mesh position={[0.85, 0.18, -0.55]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.34, 16]} />
        <meshStandardMaterial color="#1d2026" metalness={0.75} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function StudioRoom({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const blindsOpen = useStudioStore((s) => s.blindsOpen);
  const toggleBlinds = useStudioStore((s) => s.toggleBlinds);
  const selectedBookId = useStudioStore((s) => s.selectedBookId);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const roomScale = useStudioStore((s) => s.roomScale);

  const dims = useMemo(() => getRoomDimensions(roomScale), [roomScale]);

  const slatRefs = useRef<(THREE.Mesh | null)[]>([]);

  const oakFloorTex = useMemo(() => {
    const t = createWoodTexture('#9b7a58', '#5e432b', 8, 8);
    return t;
  }, []);

  useEffect(() => {
    oakFloorTex.repeat.set(4 * dims.scale, 4 * dims.scale);
    oakFloorTex.needsUpdate = true;
  }, [oakFloorTex, dims.scale]);

  const plasterTex = useMemo(() => createPlasterTexture('#e4dfd6'), []);
  const rugTex = useMemo(() => createFeltTexture('#c8c1b4', '#a89f91'), []);
  const shelfWalnutTex = useMemo(() => createWoodTexture('#5a402c', '#352214', 4, 4), []);

  useEffect(() => {
    return () => {
      oakFloorTex.dispose();
      plasterTex.dispose();
      rugTex.dispose();
      shelfWalnutTex.dispose();
    };
  }, [oakFloorTex, plasterTex, rugTex, shelfWalnutTex]);

  // Animate Venetian blind slats smoothly
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetRotX = (1 - blindsOpen) * (Math.PI * 0.44);
    slatRefs.current.forEach((slat) => {
      if (slat) {
        slat.rotation.x = THREE.MathUtils.damp(slat.rotation.x, targetRotX, 8, delta);
      }
    });
  });

  const blindSlatCount = 24;
  const wallCenterY = dims.height / 2;
  const winWidth = dims.winHalfW * 2;
  const winCenterY = 0.16 + dims.winHeight / 2;
  const headerH = Math.max(0.2, dims.height - (0.16 + dims.winHeight));
  const pierX = dims.winHalfW + dims.wallPierW / 2;
  const slatCountCeiling = Math.max(16, Math.round(16 * dims.scale));
  const rugW = 3.1 * (1 + (dims.scale - 1) * 0.35);
  const rugD = 2.3 * (1 + (dims.scale - 1) * 0.35);

  return (
    <group name="studio-room-group">
      {/* Engineered White Oak Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, dims.centerZ]} receiveShadow>
        <planeGeometry args={[dims.width, dims.depth]} />
        <meshStandardMaterial map={oakFloorTex} roughness={0.62} metalness={0.04} />
      </mesh>

      {/* Woven Bouclé Area Rug under workstation */}
      <mesh position={[0, 0.005, 0.22]} receiveShadow>
        <boxGeometry args={[rugW, 0.01, rugD]} />
        <meshStandardMaterial map={rugTex} roughness={0.94} />
      </mesh>

      {/* Ground Contact Shadows */}
      {!isSoftwareGl && (
        <ContactShadows
          position={[0, 0.012, 0.1]}
          opacity={0.34}
          scale={7.5 * dims.scale}
          blur={1.8}
          far={1.8}
          resolution={256}
        />
      )}

      {/* Ceiling & Recessed Acoustic Wood Slat Canopy */}
      <mesh position={[0, dims.height, dims.centerZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[dims.width, dims.depth]} />
        <meshStandardMaterial map={plasterTex} roughness={0.92} />
      </mesh>
      <group position={[0, dims.height - 0.04, dims.centerZ - 0.35]}>
        {Array.from({ length: slatCountCeiling }).map((_, i) => (
          <mesh key={i} position={[(i - (slatCountCeiling - 1) / 2) * 0.24, 0, 0]}>
            <boxGeometry args={[0.045, 0.05, dims.depth * 0.56]} />
            <meshStandardMaterial map={shelfWalnutTex} roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* Left Architectural Wall */}
      <mesh
        position={[-dims.halfW, wallCenterY, dims.centerZ]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[dims.depth, dims.height]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} />
      </mesh>

      {/* Right Architectural Wall */}
      <mesh
        position={[dims.halfW, wallCenterY, dims.centerZ]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[dims.depth, dims.height]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} />
      </mesh>

      {/* Back Wall behind camera */}
      <mesh position={[0, wallCenterY, dims.backZ]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[dims.width, dims.height]} />
        <meshStandardMaterial map={plasterTex} roughness={0.9} />
      </mesh>

      {/* Baseboard Trim */}
      <mesh position={[-(dims.halfW - 0.015), 0.045, dims.centerZ]}>
        <boxGeometry args={[0.03, 0.09, dims.depth]} />
        <meshStandardMaterial color="#d4cec4" roughness={0.75} />
      </mesh>
      <mesh position={[dims.halfW - 0.015, 0.045, dims.centerZ]}>
        <boxGeometry args={[0.03, 0.09, dims.depth]} />
        <meshStandardMaterial color="#d4cec4" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.045, dims.backZ - 0.015]}>
        <boxGeometry args={[dims.width, 0.09, 0.03]} />
        <meshStandardMaterial color="#d4cec4" roughness={0.75} />
      </mesh>

      {/* Window Wall Framing (z = dims.frontZ) */}
      {/* Left & Right solid wall piers */}
      <mesh position={[-pierX, wallCenterY, dims.frontZ]} receiveShadow>
        <boxGeometry args={[dims.wallPierW, dims.height, 0.14]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} />
      </mesh>
      <mesh position={[pierX, wallCenterY, dims.frontZ]} receiveShadow>
        <boxGeometry args={[dims.wallPierW, dims.height, 0.14]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} />
      </mesh>
      {/* Header & low sill */}
      <mesh position={[0, dims.height - headerH / 2, dims.frontZ]}>
        <boxGeometry args={[winWidth, headerH, 0.14]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.08, dims.frontZ]}>
        <boxGeometry args={[winWidth, 0.16, 0.16]} />
        <meshStandardMaterial color="#25282c" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Black Anodized Architectural Window Mullions */}
      {[-dims.winHalfW, -dims.winHalfW * 0.34, dims.winHalfW * 0.34, dims.winHalfW].map(
        (xPos, i) => (
          <mesh key={i} position={[xPos, winCenterY, dims.frontZ]} castShadow>
            <boxGeometry args={[0.05, dims.winHeight, 0.09]} />
            <meshStandardMaterial color="#1a1d21" roughness={0.38} metalness={0.75} />
          </mesh>
        ),
      )}
      <mesh position={[0, 2.25 + (dims.scale - 1) * 0.35, dims.frontZ]}>
        <boxGeometry args={[winWidth, 0.04, 0.08]} />
        <meshStandardMaterial color="#1a1d21" roughness={0.38} metalness={0.75} />
      </mesh>

      {/* Floor-to-Ceiling Window Glass */}
      <mesh position={[0, winCenterY, dims.frontZ]}>
        <planeGeometry args={[winWidth - 0.05, dims.winHeight - 0.04]} />
        <meshPhysicalMaterial
          color="#dcebf7"
          transparent
          opacity={0.14}
          roughness={0.06}
          metalness={0.05}
          reflectivity={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Interactive Slatted Venetian Blinds */}
      <group
        position={[0, winCenterY, dims.frontZ + 0.09]}
        onClick={(e) => {
          e.stopPropagation();
          toggleBlinds();
          studioAudio.playSwitchClick(soundEnabled, blindsOpen < 0.5);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'blinds',
            label: 'Motorized Venetian Blinds',
            hint: blindsOpen > 0.4 ? 'Click to close slats' : 'Click to open slats',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Top motorized rail */}
        <mesh position={[0, dims.winHeight / 2 - 0.04, 0]}>
          <boxGeometry args={[winWidth - 0.1, 0.045, 0.05]} />
          <meshStandardMaterial color="#1f2328" metalness={0.6} roughness={0.35} />
        </mesh>
        {Array.from({ length: blindSlatCount }).map((_, idx) => {
          const y = (dims.winHeight / 2 - 0.14) - idx * ((dims.winHeight - 0.28) / blindSlatCount);
          return (
            <mesh
              key={idx}
              ref={(el) => {
                slatRefs.current[idx] = el;
              }}
              position={[0, y, 0]}
              castShadow
            >
              <boxGeometry args={[winWidth - 0.14, 0.006, 0.042]} />
              <meshStandardMaterial color="#d8d4cb" roughness={0.55} metalness={0.1} />
            </mesh>
          );
        })}
      </group>

      {/* Exterior Horizon, Skyline, Trees & Weather */}
      <ExteriorEnvironment frontZ={dims.frontZ} width={dims.width} />

      {/* Round Wall Clock (Lagos · UTC+1) on Front-Left Wall Pier */}
      <StudioWallClock position={[dims.clockX, 2.05, dims.clockZ]} rotation={[0, 0, 0]} />

      {/* Framed Gallery Wall Art & Developer Name Portrait on Left Wall */}
      <WallArtFrame
        imageUrl={WALL_ART_1}
        position={[-(dims.halfW - 0.04), 1.66, -1.06]}
        rotation={[0, Math.PI / 2, 0]}
        label="Architectural Limestone Print"
      />
      <NamePortraitFrame
        position={[-(dims.halfW - 0.04), 1.68, -0.05]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <WallArtFrame
        imageUrl={WALL_ART_2}
        position={[-(dims.halfW - 0.04), 1.66, 0.96]}
        rotation={[0, Math.PI / 2, 0]}
        label="Scandinavian Geometric Print"
      />

      {/* Low Walnut Credenza beneath Wall Art */}
      <group position={[dims.leftCredenzaX, 0, -0.05]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.46, 1.75]} />
          <meshStandardMaterial map={shelfWalnutTex} roughness={0.55} />
        </mesh>
        {/* Steel legs */}
        {[
          [-0.18, -0.78],
          [0.18, -0.78],
          [-0.18, 0.78],
          [0.18, 0.78],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.055, lz]} castShadow>
            <cylinderGeometry args={[0.014, 0.012, 0.11, 10]} />
            <meshStandardMaterial color="#1d2024" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        {/* Sculptural ceramic bowl & vinyl crate accent */}
        <mesh position={[0, 0.61, -0.35]} castShadow>
          <cylinderGeometry args={[0.14, 0.07, 0.08, 20]} />
          <meshStandardMaterial color="#c9c2b6" roughness={0.6} />
        </mesh>
      </group>

      {/* Studio Lounge Sofa Corner revealed when expanding Studio Size into Loft proportions */}
      {dims.scale >= 1.2 && (
        <StudioLoungeCorner position={[-(dims.halfW - 0.55), 0, dims.backZ - 1.05]} />
      )}

      {/* Tall Indoor Studio Plants */}
      <StudioPlant position={[-(dims.halfW - 0.58), 0, dims.frontZ + 0.65]} />
      <StudioPlant position={[dims.halfW - 0.58, 0, dims.frontZ + 0.6]} />

      {/* Architectural Bookshelf on Right Wall with Clickable Portfolio Books */}
      <group position={[dims.rightShelfX, 0, -0.15]}>
        {/* Vertical matte steel uprights */}
        {[-0.82, 0, 0.82].map((zOff, i) => (
          <group key={i} position={[0, 1.15, zOff]}>
            <mesh position={[-0.17, 0, 0]} castShadow>
              <boxGeometry args={[0.025, 2.3, 0.025]} />
              <meshStandardMaterial color="#1e2228" metalness={0.75} roughness={0.32} />
            </mesh>
            <mesh position={[0.17, 0, 0]} castShadow>
              <boxGeometry args={[0.025, 2.3, 0.025]} />
              <meshStandardMaterial color="#1e2228" metalness={0.75} roughness={0.32} />
            </mesh>
          </group>
        ))}

        {/* 5 Solid Walnut Shelves */}
        {[0.22, 0.72, 1.22, 1.72, 2.22].map((yPos, idx) => (
          <mesh key={idx} position={[0, yPos, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.028, 1.72]} />
            <meshStandardMaterial map={shelfWalnutTex} roughness={0.55} />
          </mesh>
        ))}

        {/* 8 Selectable Technical Books across Middle Shelves */}
        {PORTFOLIO_CONFIG.books.slice(0, 4).map((book, idx) => (
          <InteractiveBook
            key={book.id}
            book={book}
            position={[0.02, 1.235 + book.height / 2, -0.58 + idx * 0.072]}
            selected={selectedBookId === book.id}
          />
        ))}
        {PORTFOLIO_CONFIG.books.slice(4, 8).map((book, idx) => (
          <InteractiveBook
            key={book.id}
            book={book}
            position={[0.02, 1.735 + book.height / 2, 0.14 + idx * 0.072]}
            selected={selectedBookId === book.id}
          />
        ))}

        {/* Decorative Sculptural Objects on Bookshelf */}
        {/* Minimalist camera/lens collectible */}
        <group position={[0, 1.29, 0.35]}>
          <mesh castShadow>
            <boxGeometry args={[0.1, 0.08, 0.14]} />
            <meshStandardMaterial color="#23262b" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh position={[-0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.032, 0.032, 0.05, 16]} />
            <meshStandardMaterial color="#111317" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
        {/* Ceramic vase */}
        <mesh position={[0, 0.85, -0.38]} castShadow>
          <cylinderGeometry args={[0.055, 0.085, 0.24, 18]} />
          <meshStandardMaterial color="#dcd6cc" roughness={0.7} />
        </mesh>
        {/* Small bronze architectural sphere sculpture on stand */}
        <group position={[0, 0.74, 0.42]}>
          <mesh position={[0, 0.015, 0]}>
            <boxGeometry args={[0.1, 0.03, 0.1]} />
            <meshStandardMaterial color="#1e2024" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.1, 0]} castShadow>
            <torusGeometry args={[0.065, 0.014, 14, 32]} />
            <meshStandardMaterial color="#b08956" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
