import { type RefObject, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { CharacterPose, useStudioStore } from '../../store/useStudioStore';
import { createHeadSkinTexture } from '../../three/proceduralTextures';

const THIGH_LEN = 0.39;
const SHIN_LEN = 0.44;
const HIP_LOCAL_Y = 0.035;
const FOOT_SOLE_HEIGHT = 0.047;

interface JointTargets {
  rootX: number;
  rootZ: number;
  rootRotY: number;
  spineX: number;
  chestX: number;
  chestY: number;
  headX: number;
  headY: number;
  headZ: number;
  lShoulderX: number;
  lShoulderY: number;
  lShoulderZ: number;
  lElbowX: number;
  rShoulderX: number;
  rShoulderY: number;
  rShoulderZ: number;
  rElbowX: number;
  lThighX: number;
  lShinX: number;
  rThighX: number;
  rShinX: number;
}

function getPoseTargets(pose: CharacterPose, t: number): JointTargets {
  const breathe = Math.sin(t * 1.8) * 0.008;
  switch (pose) {
    case 'typing': {
      const burst = 0.75 + 0.25 * Math.sin(t * 2.1);
      const lTap = Math.sin(t * 15.5) * 0.036 * burst;
      const rTap = Math.sin(t * 17.2 + 1.4) * 0.036 * burst;
      const lDrift = Math.sin(t * 3.7) * 0.032;
      const rDrift = Math.cos(t * 4.1) * 0.032;
      return {
        rootX: 0,
        rootZ: 0.56,
        rootRotY: Math.PI,
        spineX: 0.09 + breathe,
        chestX: 0.06,
        chestY: Math.sin(t * 1.4) * 0.02,
        headX: 0.14 + Math.sin(t * 1.9) * 0.02,
        headY: Math.sin(t * 0.9) * 0.055,
        headZ: 0,
        lShoulderX: -0.44 + lTap * 0.25,
        lShoulderY: -0.26 + lDrift,
        lShoulderZ: -0.08,
        lElbowX: -1.56 - lTap * 0.45,
        rShoulderX: -0.44 + rTap * 0.25,
        rShoulderY: 0.41 + rDrift,
        rShoulderZ: 0.12,
        rElbowX: -1.58 - rTap * 0.45,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
    case 'mouse': {
      const mSweep = Math.sin(t * 2.5) * 0.04;
      return {
        rootX: 0,
        rootZ: 0.57,
        rootRotY: Math.PI,
        spineX: 0.05 + breathe,
        chestX: 0.04,
        chestY: -0.04,
        headX: 0.08,
        headY: -0.08 + Math.sin(t * 0.65) * 0.05,
        headZ: 0,
        lShoulderX: -0.36,
        lShoulderY: 0.02,
        lShoulderZ: 0.06,
        lElbowX: -1.46,
        rShoulderX: -0.43,
        rShoulderY: -0.2 + mSweep,
        rShoulderZ: -0.1,
        rElbowX: -1.47,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
    case 'looking': {
      return {
        rootX: 0,
        rootZ: 0.58,
        rootRotY: Math.PI,
        spineX: 0.05 + breathe,
        chestX: 0.04,
        chestY: Math.sin(t * 0.4) * 0.045,
        headX: 0.04,
        headY: Math.sin(t * 0.55) * 0.18,
        headZ: 0.025,
        lShoulderX: -0.36,
        lShoulderY: 0.02,
        lShoulderZ: 0.06,
        lElbowX: -1.46,
        rShoulderX: -0.36,
        rShoulderY: -0.01,
        rShoulderZ: -0.06,
        rElbowX: -1.46,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
    case 'leaning': {
      return {
        rootX: 0,
        rootZ: 0.63,
        rootRotY: Math.PI,
        spineX: -0.15 + breathe,
        chestX: -0.09,
        chestY: 0.03,
        headX: 0.07,
        headY: Math.sin(t * 0.45) * 0.12,
        headZ: -0.02,
        lShoulderX: -0.18,
        lShoulderY: 0.08,
        lShoulderZ: 0.16,
        lElbowX: -1.16,
        rShoulderX: -0.18,
        rShoulderY: -0.08,
        rShoulderZ: -0.16,
        rElbowX: -1.16,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
    case 'stretching': {
      const stretchPulse = 0.5 + 0.5 * Math.sin(t * 2.1);
      return {
        rootX: 0,
        rootZ: 0.62,
        rootRotY: Math.PI,
        spineX: -0.13 * stretchPulse + breathe,
        chestX: -0.09 * stretchPulse,
        chestY: 0,
        headX: -0.14 * stretchPulse,
        headY: 0,
        headZ: 0,
        lShoulderX: -2.42 - 0.14 * stretchPulse,
        lShoulderY: 0.14,
        lShoulderZ: 0.3,
        lElbowX: -0.35,
        rShoulderX: -2.42 - 0.14 * stretchPulse,
        rShoulderY: -0.14,
        rShoulderZ: -0.3,
        rElbowX: -0.35,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
    case 'drinking': {
      const sip = 0.5 + 0.5 * Math.sin(t * 2.2 - 0.8);
      return {
        rootX: 0,
        rootZ: 0.58,
        rootRotY: Math.PI,
        spineX: 0.05 + breathe,
        chestX: 0.02,
        chestY: -0.08,
        headX: -0.15 * sip,
        headY: -0.05,
        headZ: 0,
        lShoulderX: -0.36,
        lShoulderY: 0.02,
        lShoulderZ: 0.06,
        lElbowX: -1.46,
        rShoulderX: -0.88 - 0.34 * sip,
        rShoulderY: -0.14,
        rShoulderZ: -0.05,
        rElbowX: -1.25 - 0.48 * sip,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
    case 'standing': {
      return {
        rootX: -0.62,
        rootZ: 0.86,
        rootRotY: Math.PI + 0.38,
        spineX: 0.02 + breathe,
        chestX: 0.02,
        chestY: Math.sin(t * 0.5) * 0.06,
        headX: 0.04,
        headY: Math.sin(t * 0.6) * 0.15,
        headZ: 0,
        lShoulderX: 0.04,
        lShoulderY: 0,
        lShoulderZ: 0.1,
        lElbowX: -0.18,
        rShoulderX: 0.04,
        rShoulderY: 0,
        rShoulderZ: -0.1,
        rElbowX: -0.2,
        lThighX: 0.02,
        lShinX: 0.04,
        rThighX: -0.02,
        rShinX: 0.04,
      };
    }
    case 'break': {
      return {
        rootX: 0.85,
        rootZ: -0.68,
        rootRotY: Math.PI - 0.22,
        spineX: 0.03 + breathe,
        chestX: 0.02,
        chestY: Math.sin(t * 0.4) * 0.08,
        headX: -0.04,
        headY: Math.sin(t * 0.45) * 0.22,
        headZ: 0,
        lShoulderX: 0.06,
        lShoulderY: 0,
        lShoulderZ: 0.12,
        lElbowX: -0.45,
        rShoulderX: 0.06,
        rShoulderY: 0,
        rShoulderZ: -0.12,
        rElbowX: -0.45,
        lThighX: 0.02,
        lShinX: 0.04,
        rThighX: -0.02,
        rShinX: 0.04,
      };
    }
    case 'sitting':
    default: {
      return {
        rootX: 0,
        rootZ: 0.58,
        rootRotY: Math.PI,
        spineX: 0.05 + breathe,
        chestX: 0.04,
        chestY: 0,
        headX: 0.06,
        headY: Math.sin(t * 0.5) * 0.08,
        headZ: 0,
        lShoulderX: -0.36,
        lShoulderY: 0.02,
        lShoulderZ: 0.06,
        lElbowX: -1.46,
        rShoulderX: -0.36,
        rShoulderY: -0.01,
        rShoulderZ: -0.06,
        rElbowX: -1.46,
        lThighX: -1.5,
        lShinX: 1.52,
        rThighX: -1.5,
        rShinX: 1.52,
      };
    }
  }
}

/**
 * Returns the minimum safe world-space Y height above the desk surface at (wx, wz),
 * or null if (wx, wz) is outside the desk footprint.
 */
function getDeskSurfaceMinY(wx: number, wz: number): number | null {
  if (wx < -1.03 || wx > 1.03 || wz < -0.45 || wz > 0.44) {
    return null;
  }
  // Keyboard zone (keycaps sit around y = 0.771 resting, 0.767 depressed)
  if (wx > -0.185 && wx < 0.145 && wz > 0.09 && wz < 0.225) {
    return 0.766;
  }
  // Wireless mouse zone (mouse top sits around y = 0.785)
  if (wx >= 0.235 && wx < 0.42 && wz > 0.07 && wz < 0.24) {
    return 0.785;
  }
  // Desk mat / walnut desktop surface (y = 0.750 - 0.753)
  return 0.763;
}

function CustomGLBCharacter({ url }: { url: string }) {
  const [gltfScene, setGltfScene] = useState<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const characterPose = useStudioStore((s) => s.characterPose);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);

    loader.load(
      url,
      (gltf) => {
        if (cancelled) return;
        gltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        const mixer = new THREE.AnimationMixer(gltf.scene);
        if (gltf.animations.length > 0) {
          const clip =
            THREE.AnimationClip.findByName(gltf.animations, characterPose) ??
            gltf.animations[0];
          mixer.clipAction(clip).play();
        }
        mixerRef.current = mixer;
        setGltfScene(gltf.scene);
      },
      undefined,
      () => {
        if (!cancelled) setGltfScene(null);
      },
    );

    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      draco.dispose();
    };
  }, [url, characterPose]);

  useFrame((_, delta) => {
    mixerRef.current?.update(Math.min(delta, 0.05));
  });

  if (!gltfScene) return null;
  return (
    <primitive
      object={gltfScene}
      position={[0, 0, 0.6]}
      rotation={[0, Math.PI, 0]}
    />
  );
}

/**
 * Proportionally sculpted human hand attached at the wrist (y = -0.238 below elbow),
 * with world-space collision markers for wrist, palm, and fingertips.
 */
function SculptedHand({
  side,
  skinMaterial,
  handRef,
  fingerRefs,
  wristMarkerRef,
  palmMarkerRef,
  tipMarkerRef,
}: {
  side: 'left' | 'right';
  skinMaterial: THREE.Material;
  handRef: RefObject<THREE.Group | null>;
  fingerRefs: RefObject<(THREE.Group | null)[]>;
  wristMarkerRef: RefObject<THREE.Object3D | null>;
  palmMarkerRef: RefObject<THREE.Object3D | null>;
  tipMarkerRef: RefObject<THREE.Object3D | null>;
}) {
  const medialSign = side === 'left' ? -1 : 1;
  const fingerX = [-0.018, -0.006, 0.006, 0.018];
  const fingerLengths = [0.028, 0.034, 0.031, 0.024];

  return (
    <group ref={handRef} position={[0, -0.238, 0]} rotation={[0.12, 0, 0]}>
      <object3D ref={wristMarkerRef} position={[0, 0, 0]} />
      <object3D ref={palmMarkerRef} position={[0, -0.034, 0]} />

      {/* Exposed skin wrist transition */}
      <mesh position={[0, 0.006, 0]} scale={[1.05, 1.0, 0.72]} material={skinMaterial} castShadow>
        <cylinderGeometry args={[0.021, 0.022, 0.03, 14]} />
      </mesh>
      {/* Anatomically slim palm */}
      <mesh position={[0, -0.025, 0]} scale={[1.0, 1.0, 0.42]} material={skinMaterial} castShadow>
        <boxGeometry args={[0.052, 0.048, 0.036]} />
      </mesh>
      <mesh position={[0, -0.047, 0]} scale={[1.0, 0.65, 0.45]} material={skinMaterial}>
        <capsuleGeometry args={[0.023, 0.016, 4, 10]} />
      </mesh>
      {/* Opposable Thumb */}
      <group
        position={[medialSign * 0.024, -0.02, 0.008]}
        rotation={[0.25, 0, -medialSign * 0.46]}
      >
        <mesh position={[0, -0.014, 0]} material={skinMaterial} castShadow>
          <capsuleGeometry args={[0.0058, 0.017, 4, 8]} />
        </mesh>
      </group>
      {/* 4 Slim Articulated Fingers */}
      {fingerX.map((fx, i) => (
        <group
          key={i}
          ref={(el) => {
            if (fingerRefs.current) {
              fingerRefs.current[i] = el;
            }
          }}
          position={[fx, -0.049, 0.002]}
          rotation={[0.3, 0, 0]}
        >
          {i === 1 && <object3D ref={tipMarkerRef} position={[0, -fingerLengths[i], 0]} />}
          <mesh position={[0, -fingerLengths[i] / 2, 0]} material={skinMaterial} castShadow>
            <capsuleGeometry args={[0.0044, fingerLengths[i], 4, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Builds unified, realistically sculpted head, neck, and curved baseball cap geometries.
 */
function buildRealisticHeadGeometries() {
  // 1. Unified Sculpted Cranium + Tapered Jaw + Subtle Brow & Eye Sockets
  // phiStart = -PI/2 puts the UV seam at -Z (back of head) and center of face at u=0.5 (+Z).
  const headGeo = new THREE.SphereGeometry(0.1, 48, 36, -Math.PI / 2, Math.PI * 2);
  const pos = headGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Base adult male head proportions (narrower, taller oval cranium)
    x *= 0.81;
    y *= 1.14;
    z *= 0.94;

    // Taper lower half into an authentic jaw & chin
    if (y < 0) {
      const t = Math.min(1, -y / 0.114);
      const jawNarrow = 1 - 0.36 * Math.pow(t, 1.45);
      x *= jawNarrow;
      if (z > 0) {
        // Bring chin gently forward while narrowing laterally
        z += 0.016 * Math.sin(t * Math.PI * 0.78) * Math.max(0, 1 - Math.abs(x) / 0.07);
      } else {
        // Tuck under-neck/occiput smoothly
        z *= 1 - 0.18 * Math.pow(t, 1.3);
      }
    }

    // Subtle facial sculpting on front (+Z)
    if (z > 0.02) {
      // Gentle brow ridge above eyes
      const browFactor = Math.exp(-Math.pow((y - 0.025) / 0.016, 2)) * Math.max(0, 1 - Math.abs(x) / 0.065);
      z += 0.0045 * browFactor;

      // Subtle eye socket hollows
      const eyeL = Math.exp(-(Math.pow((x - 0.03) / 0.018, 2) + Math.pow((y - 0.009) / 0.013, 2)));
      const eyeR = Math.exp(-(Math.pow((x + 0.03) / 0.018, 2) + Math.pow((y - 0.009) / 0.013, 2)));
      z -= 0.0065 * (eyeL + eyeR);

      // Gentle cheekbone prominence
      const cheekL = Math.exp(-(Math.pow((x - 0.044) / 0.022, 2) + Math.pow((y + 0.014) / 0.02, 2)));
      const cheekR = Math.exp(-(Math.pow((x + 0.044) / 0.022, 2) + Math.pow((y + 0.014) / 0.02, 2)));
      z += 0.0035 * (cheekL + cheekR);
    }

    pos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();

  // 2. Natural Tapered Neck (trapezius collar base -> neck column -> skull base)
  const neckPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.056, 0.008),
    new THREE.Vector2(0.048, 0.035),
    new THREE.Vector2(0.045, 0.07),
    new THREE.Vector2(0.05, 0.105),
    new THREE.Vector2(0.01, 0.11),
  ];
  const neckGeo = new THREE.LatheGeometry(neckPts, 24);
  neckGeo.scale(0.95, 1, 1.02);

  // 3. Sculpted Nose Bridge
  const nosePts = [
    new THREE.Vector2(0.002, 0),
    new THREE.Vector2(0.011, 0.006),
    new THREE.Vector2(0.009, 0.018),
    new THREE.Vector2(0.0065, 0.034),
    new THREE.Vector2(0.002, 0.04),
  ];
  const noseGeo = new THREE.LatheGeometry(nosePts, 14);
  noseGeo.scale(0.85, 1.0, 1.15);

  // 4. Fitted Studio Baseball Cap Crown (upper hemisphere sculpted cleanly over cranium)
  const capCrownGeo = new THREE.SphereGeometry(0.1045, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.53);
  const capPos = capCrownGeo.attributes.position;
  for (let i = 0; i < capPos.count; i++) {
    const x = capPos.getX(i) * 0.835;
    const y = capPos.getY(i) * 1.06;
    const z = capPos.getZ(i) * 0.965;
    capPos.setXYZ(i, x, y, z);
  }
  capCrownGeo.computeVertexNormals();

  // 5. Curved Stitched Cap Brim / Visor (realistic arch across X and slight downward tilt in Z)
  const brimGeo = new THREE.BoxGeometry(0.156, 0.006, 0.105, 18, 1, 10);
  const bPos = brimGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    let x = bPos.getX(i);
    let y = bPos.getY(i);
    const z = bPos.getZ(i);
    // Normalize z from -0.0525 (back) to +0.0525 (front tip)
    const zNorm = Math.max(0, (z + 0.0525) / 0.105);
    // Round front corners into realistic visor arc
    const xRatio = x / 0.078;
    const edgeRound = Math.max(0.25, 1 - Math.pow(xRatio, 2) * 0.65);
    const zCurved = -0.0525 + zNorm * 0.105 * edgeRound;
    // Narrow slightly toward tip
    x *= 1 - 0.12 * zNorm;
    // Authentic baseball cap visor arch (edges droop downward)
    y -= Math.pow(xRatio, 2) * 0.022 * (0.35 + 0.65 * zNorm);
    // Slight downward visor pitch toward front tip
    y -= zNorm * 0.012;
    bPos.setXYZ(i, x, y, zCurved);
  }
  brimGeo.computeVertexNormals();

  // 6. Sculpted Architectural Eyeglasses (frames, lenses, bridge, temple arms)
  const makeRoundedRectPath = (w: number, h: number, r: number, target?: THREE.Path) => {
    const p = target ?? new THREE.Shape();
    const hw = w / 2;
    const hh = h / 2;
    p.moveTo(-hw + r, -hh);
    p.lineTo(hw - r, -hh);
    p.quadraticCurveTo(hw, -hh, hw, -hh + r);
    p.lineTo(hw, hh - r);
    p.quadraticCurveTo(hw, hh, hw - r, hh);
    p.lineTo(-hw + r, hh);
    p.quadraticCurveTo(-hw, hh, -hw, hh - r);
    p.lineTo(-hw, -hh + r);
    p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return p;
  };

  const frameShape = makeRoundedRectPath(0.036, 0.024, 0.0065) as THREE.Shape;
  const lensHole = makeRoundedRectPath(0.0305, 0.0185, 0.0045, new THREE.Path());
  frameShape.holes.push(lensHole);

  const glassesRimGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.0022,
    bevelEnabled: true,
    bevelThickness: 0.00055,
    bevelSize: 0.00045,
    bevelSegments: 2,
    curveSegments: 14,
  });
  glassesRimGeo.translate(0, 0, -0.0011);

  const lensShape = makeRoundedRectPath(0.031, 0.019, 0.0045) as THREE.Shape;
  const glassesLensGeo = new THREE.ShapeGeometry(lensShape, 14);

  const glassesBridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.0135, 0.1785, 0.106),
    new THREE.Vector3(-0.006, 0.1806, 0.1072),
    new THREE.Vector3(0, 0.1812, 0.1076),
    new THREE.Vector3(0.006, 0.1806, 0.1072),
    new THREE.Vector3(0.0135, 0.1785, 0.106),
  ]);
  const glassesBridgeGeo = new THREE.TubeGeometry(glassesBridgeCurve, 16, 0.00145, 8, false);

  const buildTempleGeo = (sideSign: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sideSign * 0.047, 0.1785, 0.1035),
      new THREE.Vector3(sideSign * 0.072, 0.1778, 0.072),
      new THREE.Vector3(sideSign * 0.0835, 0.1768, 0.025),
      new THREE.Vector3(sideSign * 0.083, 0.1755, -0.004),
      new THREE.Vector3(sideSign * 0.0805, 0.163, -0.0175),
      new THREE.Vector3(sideSign * 0.078, 0.148, -0.013),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.00145, 8, false);
  };
  const glassesTempleRGeo = buildTempleGeo(-1);
  const glassesTempleLGeo = buildTempleGeo(1);

  // 7. Tailored Studio Nose & Face Mask (closed double-wall shell hugging nose bridge & chin)
  const nu = 28;
  const nv = 24;
  const cols = nu + 1;
  const rows = nv + 1;
  const surfacePointCount = cols * rows;
  const evalMaskPoint = (u: number, v: number, target: THREE.Vector3) => {
    const absU = Math.abs(u);
    const yTop = 0.166 - 0.02 * Math.pow(absU, 1.35);
    const yBot = 0.06 + 0.032 * Math.pow(absU, 1.45);
    const y = yTop * (1 - v) + yBot * v;

    const phi = u * 1.24;
    const halfW = 0.074 * (1 - 0.16 * v) + 0.005 * Math.sin(v * Math.PI);
    const x = halfW * Math.sin(phi);

    const zCenter =
      0.1055 +
      0.014 * Math.sin(v * Math.PI * 0.85) -
      0.043 * Math.pow(v, 2.2) +
      0.009 * Math.exp(-Math.pow((v - 0.27) / 0.24, 2)) * Math.exp(-Math.pow(u / 0.48, 2)) +
      0.0065 * Math.exp(-Math.pow((v - 0.56) / 0.26, 2)) * Math.exp(-Math.pow(u / 0.65, 2));
    const zEdge = 0.052 - 0.01 * v;
    const forwardMix = Math.pow(Math.max(0, Math.cos(phi * 0.86)), 1.15);
    const pleat =
      Math.sin(v * Math.PI * 3.0) * 0.0015 * (1 - absU * absU) * Math.sin(v * Math.PI);
    const centerSeam = 0.0016 * Math.exp(-Math.pow(u / 0.085, 2)) * (1 - 0.25 * v);
    const z = zEdge + (zCenter - zEdge) * forwardMix + pleat + centerSeam;

    target.set(x, y, z);
    return target;
  };

  const maskPositions = new Float32Array(surfacePointCount * 2 * 3);
  const pTmp = new THREE.Vector3();
  const nTmp = new THREE.Vector3();
  const shellThickness = 0.0022;

  for (let iv = 0; iv <= nv; iv++) {
    const v = iv / nv;
    for (let iu = 0; iu <= nu; iu++) {
      const u = (iu / nu) * 2 - 1;
      evalMaskPoint(u, v, pTmp);
      const idx = iv * cols + iu;
      maskPositions[idx * 3] = pTmp.x;
      maskPositions[idx * 3 + 1] = pTmp.y;
      maskPositions[idx * 3 + 2] = pTmp.z;

      // Offset inward along approximate radial normal toward cheek/mouth interior
      nTmp.set(pTmp.x * 0.9, (pTmp.y - 0.125) * 0.45, Math.max(0.03, pTmp.z - 0.03)).normalize();
      const innerIdx = surfacePointCount + idx;
      maskPositions[innerIdx * 3] = pTmp.x - nTmp.x * shellThickness;
      maskPositions[innerIdx * 3 + 1] = pTmp.y - nTmp.y * shellThickness;
      maskPositions[innerIdx * 3 + 2] = pTmp.z - nTmp.z * shellThickness;
    }
  }

  const maskIndices: number[] = [];
  // Outer surface (+normal)
  for (let iv = 0; iv < nv; iv++) {
    for (let iu = 0; iu < nu; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = (iv + 1) * cols + iu;
      const d = c + 1;
      maskIndices.push(a, c, b, b, c, d);
    }
  }
  // Inner lining surface (reversed winding)
  for (let iv = 0; iv < nv; iv++) {
    for (let iu = 0; iu < nu; iu++) {
      const a = surfacePointCount + iv * cols + iu;
      const b = a + 1;
      const c = surfacePointCount + (iv + 1) * cols + iu;
      const d = c + 1;
      maskIndices.push(a, b, c, b, d, c);
    }
  }
  // Perimeter stitched seam (top, bottom, left, right edges)
  for (let iu = 0; iu < nu; iu++) {
    // Top edge (iv = 0)
    const o0 = iu;
    const o1 = iu + 1;
    const i0 = surfacePointCount + o0;
    const i1 = surfacePointCount + o1;
    maskIndices.push(o0, o1, i0, o1, i1, i0);
    // Bottom edge (iv = nv)
    const bo0 = nv * cols + iu;
    const bo1 = bo0 + 1;
    const bi0 = surfacePointCount + bo0;
    const bi1 = surfacePointCount + bo1;
    maskIndices.push(bo0, bi0, bo1, bo1, bi0, bi1);
  }
  for (let iv = 0; iv < nv; iv++) {
    // Left-cheek (-X) edge (iu = 0)
    const lo0 = iv * cols;
    const lo1 = (iv + 1) * cols;
    const li0 = surfacePointCount + lo0;
    const li1 = surfacePointCount + lo1;
    maskIndices.push(lo0, li0, lo1, lo1, li0, li1);
    // Right-cheek (+X) edge (iu = nu)
    const ro0 = iv * cols + nu;
    const ro1 = (iv + 1) * cols + nu;
    const ri0 = surfacePointCount + ro0;
    const ri1 = surfacePointCount + ro1;
    maskIndices.push(ro0, ro1, ri0, ro1, ri1, ri0);
  }

  const maskGeo = new THREE.BufferGeometry();
  maskGeo.setAttribute('position', new THREE.BufferAttribute(maskPositions, 3));
  maskGeo.setIndex(maskIndices);
  maskGeo.computeVertexNormals();

  // Moldable metallic nose clip along upper nose bridge of mask
  const noseWirePoints: THREE.Vector3[] = [];
  for (let s = -4; s <= 4; s++) {
    const u = (s / 4) * 0.42;
    const pt = evalMaskPoint(u, 0.035, new THREE.Vector3());
    pt.z += 0.0014;
    pt.y += 0.0005;
    noseWirePoints.push(pt);
  }
  const maskNoseWireGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(noseWirePoints),
    20,
    0.00125,
    8,
    false,
  );

  // Elastic Ear Loops hugging behind left & right ears
  const buildMaskStrapGeo = (sideSign: -1 | 1) => {
    const topAnchor = evalMaskPoint(sideSign * 0.96, 0.14, new THREE.Vector3());
    const botAnchor = evalMaskPoint(sideSign * 0.96, 0.82, new THREE.Vector3());
    const curve = new THREE.CatmullRomCurve3([
      topAnchor,
      new THREE.Vector3(sideSign * 0.081, 0.17, 0.012),
      new THREE.Vector3(sideSign * 0.083, 0.162, -0.015),
      new THREE.Vector3(sideSign * 0.081, 0.144, -0.014),
      new THREE.Vector3(sideSign * 0.075, 0.125, 0.012),
      botAnchor,
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.00125, 6, false);
  };
  const maskStrapRGeo = buildMaskStrapGeo(-1);
  const maskStrapLGeo = buildMaskStrapGeo(1);

  return {
    headGeo,
    neckGeo,
    noseGeo,
    capCrownGeo,
    brimGeo,
    glassesRimGeo,
    glassesLensGeo,
    glassesBridgeGeo,
    glassesTempleRGeo,
    glassesTempleLGeo,
    maskGeo,
    maskNoseWireGeo,
    maskStrapRGeo,
    maskStrapLGeo,
  };
}

export function DeveloperCharacter() {
  const characterPose = useStudioStore((s) => s.characterPose);
  const wearingHeadphones = useStudioStore((s) => s.wearingHeadphones);
  const wearingGlasses = useStudioStore((s) => s.wearingGlasses);
  const wearingMask = useStudioStore((s) => s.wearingMask);
  const customCharacterUrl = useStudioStore((s) => s.customCharacterUrl);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);

  const rootRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);
  const chestRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const lShoulderRef = useRef<THREE.Group>(null);
  const lElbowRef = useRef<THREE.Group>(null);
  const rShoulderRef = useRef<THREE.Group>(null);
  const rElbowRef = useRef<THREE.Group>(null);
  const lThighRef = useRef<THREE.Group>(null);
  const lShinRef = useRef<THREE.Group>(null);
  const lFootRef = useRef<THREE.Group>(null);
  const rThighRef = useRef<THREE.Group>(null);
  const rShinRef = useRef<THREE.Group>(null);
  const rFootRef = useRef<THREE.Group>(null);
  const lEyelidRef = useRef<THREE.Mesh>(null);
  const rEyelidRef = useRef<THREE.Mesh>(null);

  const lHandRef = useRef<THREE.Group>(null);
  const rHandRef = useRef<THREE.Group>(null);
  const lFingerRefs = useRef<(THREE.Group | null)[]>([]);
  const rFingerRefs = useRef<(THREE.Group | null)[]>([]);

  // Hand world-space collision constraint markers
  const lWristMarkerRef = useRef<THREE.Object3D>(null);
  const lPalmMarkerRef = useRef<THREE.Object3D>(null);
  const lTipMarkerRef = useRef<THREE.Object3D>(null);
  const rWristMarkerRef = useRef<THREE.Object3D>(null);
  const rPalmMarkerRef = useRef<THREE.Object3D>(null);
  const rTipMarkerRef = useRef<THREE.Object3D>(null);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  const headSkinTex = useMemo(() => createHeadSkinTexture(), []);

  const geo = useMemo(() => {
    const torsoPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.132, 0.02),
      new THREE.Vector2(0.138, 0.11),
      new THREE.Vector2(0.158, 0.24),
      new THREE.Vector2(0.165, 0.34),
      new THREE.Vector2(0.13, 0.42),
      new THREE.Vector2(0.062, 0.45),
      new THREE.Vector2(0.01, 0.455),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 24);
    torsoGeo.scale(1.16, 1.0, 0.72);

    const upperArmPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.049, 0.02),
      new THREE.Vector2(0.046, 0.11),
      new THREE.Vector2(0.039, 0.21),
      new THREE.Vector2(0.034, 0.238),
      new THREE.Vector2(0.01, 0.24),
    ];
    const upperArmGeo = new THREE.LatheGeometry(upperArmPts, 18);

    const forearmPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.038, 0.015),
      new THREE.Vector2(0.035, 0.1),
      new THREE.Vector2(0.028, 0.195),
      new THREE.Vector2(0.026, 0.213),
      new THREE.Vector2(0.01, 0.215),
    ];
    const forearmGeo = new THREE.LatheGeometry(forearmPts, 18);

    const thighPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.072, 0.025),
      new THREE.Vector2(0.07, 0.17),
      new THREE.Vector2(0.056, 0.34),
      new THREE.Vector2(0.05, 0.388),
      new THREE.Vector2(0.01, 0.39),
    ];
    const thighGeo = new THREE.LatheGeometry(thighPts, 18);

    const shinPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.052, 0.02),
      new THREE.Vector2(0.055, 0.15),
      new THREE.Vector2(0.04, 0.36),
      new THREE.Vector2(0.034, 0.435),
      new THREE.Vector2(0.01, 0.44),
    ];
    const shinGeo = new THREE.LatheGeometry(shinPts, 18);

    const headGeos = buildRealisticHeadGeometries();

    return {
      torsoGeo,
      upperArmGeo,
      forearmGeo,
      thighGeo,
      shinGeo,
      ...headGeos,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geo).forEach((g) => g.dispose());
      headSkinTex.dispose();
    };
  }, [geo, headSkinTex]);

  const materials = useMemo(
    () => ({
      skin: new THREE.MeshPhysicalMaterial({
        color: '#653e27',
        roughness: 0.5,
        metalness: 0.02,
        sheen: 0.26,
        sheenColor: new THREE.Color('#9c6344'),
        sheenRoughness: 0.65,
      }),
      headSkin: new THREE.MeshPhysicalMaterial({
        map: headSkinTex,
        roughness: 0.52,
        metalness: 0.02,
        sheen: 0.24,
        sheenColor: new THREE.Color('#9c6344'),
        sheenRoughness: 0.68,
      }),
      capFabric: new THREE.MeshPhysicalMaterial({
        color: '#20252d',
        roughness: 0.88,
        sheen: 0.35,
        sheenColor: new THREE.Color('#4a5360'),
        sheenRoughness: 0.8,
      }),
      capUndervisor: new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.92 }),
      capEmblem: new THREE.MeshStandardMaterial({
        color: '#d4a373',
        metalness: 0.55,
        roughness: 0.35,
      }),
      sweater: new THREE.MeshPhysicalMaterial({
        color: '#2b323b',
        roughness: 0.86,
        sheen: 0.45,
        sheenColor: new THREE.Color('#5b6675'),
        sheenRoughness: 0.8,
      }),
      innerTee: new THREE.MeshStandardMaterial({ color: '#e5e2dc', roughness: 0.82 }),
      trousers: new THREE.MeshPhysicalMaterial({
        color: '#191d23',
        roughness: 0.84,
        sheen: 0.25,
        sheenColor: new THREE.Color('#3b424d'),
      }),
      shoeUpper: new THREE.MeshStandardMaterial({ color: '#edeae3', roughness: 0.55 }),
      shoeSole: new THREE.MeshStandardMaterial({ color: '#d5cfc4', roughness: 0.72 }),
      shoeAccent: new THREE.MeshStandardMaterial({ color: '#2b313a', roughness: 0.5 }),
      watch: new THREE.MeshStandardMaterial({
        color: '#b8bec6',
        metalness: 0.9,
        roughness: 0.2,
      }),
      sclera: new THREE.MeshStandardMaterial({ color: '#f0eee9', roughness: 0.25 }),
      iris: new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.12 }),
      glassesFrame: new THREE.MeshPhysicalMaterial({
        color: '#1b1e24',
        metalness: 0.45,
        roughness: 0.26,
        clearcoat: 0.6,
        clearcoatRoughness: 0.2,
      }),
      glassesTrim: new THREE.MeshStandardMaterial({
        color: '#c9b393',
        metalness: 0.85,
        roughness: 0.24,
      }),
      glassesLens: new THREE.MeshPhysicalMaterial({
        color: '#dceaf7',
        transparent: true,
        opacity: 0.2,
        roughness: 0.04,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        ior: 1.52,
        reflectivity: 0.95,
        depthWrite: false,
      }),
      maskFabric: new THREE.MeshPhysicalMaterial({
        color: '#1e232b',
        roughness: 0.88,
        metalness: 0.02,
        sheen: 0.42,
        sheenColor: new THREE.Color('#4d5768'),
        sheenRoughness: 0.78,
      }),
      maskNoseClip: new THREE.MeshStandardMaterial({
        color: '#6b7382',
        metalness: 0.68,
        roughness: 0.3,
      }),
      maskStrap: new THREE.MeshStandardMaterial({
        color: '#15181e',
        roughness: 0.84,
      }),
    }),
    [headSkinTex],
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    const target = getPoseTargets(characterPose, t);
    const k = 7.5;

    if (rootRef.current) {
      rootRef.current.position.x = THREE.MathUtils.damp(
        rootRef.current.position.x,
        target.rootX,
        5,
        delta,
      );
      rootRef.current.position.z = THREE.MathUtils.damp(
        rootRef.current.position.z,
        target.rootZ,
        5,
        delta,
      );
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        target.rootRotY,
        5,
        delta,
      );
    }

    if (spineRef.current) {
      spineRef.current.rotation.x = THREE.MathUtils.damp(
        spineRef.current.rotation.x,
        target.spineX,
        k,
        delta,
      );
    }
    if (chestRef.current) {
      chestRef.current.rotation.x = THREE.MathUtils.damp(
        chestRef.current.rotation.x,
        target.chestX,
        k,
        delta,
      );
      chestRef.current.rotation.y = THREE.MathUtils.damp(
        chestRef.current.rotation.y,
        target.chestY,
        k,
        delta,
      );
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        target.headX,
        k,
        delta,
      );
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        target.headY,
        k,
        delta,
      );
      headRef.current.rotation.z = THREE.MathUtils.damp(
        headRef.current.rotation.z,
        target.headZ,
        k,
        delta,
      );
    }

    if (lShoulderRef.current) {
      lShoulderRef.current.rotation.x = THREE.MathUtils.damp(
        lShoulderRef.current.rotation.x,
        target.lShoulderX,
        k * 1.4,
        delta,
      );
      lShoulderRef.current.rotation.y = THREE.MathUtils.damp(
        lShoulderRef.current.rotation.y,
        target.lShoulderY,
        k,
        delta,
      );
      lShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        lShoulderRef.current.rotation.z,
        target.lShoulderZ,
        k,
        delta,
      );
    }
    if (lElbowRef.current) {
      lElbowRef.current.rotation.x = THREE.MathUtils.damp(
        lElbowRef.current.rotation.x,
        target.lElbowX,
        k * 1.4,
        delta,
      );
    }

    if (rShoulderRef.current) {
      rShoulderRef.current.rotation.x = THREE.MathUtils.damp(
        rShoulderRef.current.rotation.x,
        target.rShoulderX,
        k * 1.4,
        delta,
      );
      rShoulderRef.current.rotation.y = THREE.MathUtils.damp(
        rShoulderRef.current.rotation.y,
        target.rShoulderY,
        k,
        delta,
      );
      rShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        rShoulderRef.current.rotation.z,
        target.rShoulderZ,
        k,
        delta,
      );
    }
    if (rElbowRef.current) {
      rElbowRef.current.rotation.x = THREE.MathUtils.damp(
        rElbowRef.current.rotation.x,
        target.rElbowX,
        k * 1.4,
        delta,
      );
    }

    // Constrained Leg Damping + Exact Floor-Lock Kinematics
    if (lThighRef.current && lShinRef.current && rThighRef.current && rShinRef.current) {
      const nextLThigh = THREE.MathUtils.clamp(
        THREE.MathUtils.damp(lThighRef.current.rotation.x, target.lThighX, 6, delta),
        -1.62,
        0.35,
      );
      const nextLShin = THREE.MathUtils.clamp(
        THREE.MathUtils.damp(lShinRef.current.rotation.x, target.lShinX, 6, delta),
        0.02,
        1.75,
      );
      const nextRThigh = THREE.MathUtils.clamp(
        THREE.MathUtils.damp(rThighRef.current.rotation.x, target.rThighX, 6, delta),
        -1.62,
        0.35,
      );
      const nextRShin = THREE.MathUtils.clamp(
        THREE.MathUtils.damp(rShinRef.current.rotation.x, target.rShinX, 6, delta),
        0.02,
        1.75,
      );

      lThighRef.current.rotation.x = nextLThigh;
      lShinRef.current.rotation.x = nextLShin;
      rThighRef.current.rotation.x = nextRThigh;
      rShinRef.current.rotation.x = nextRShin;

      // Counter-rotate ankles so sneaker soles remain parallel to the studio floor
      if (lFootRef.current) {
        lFootRef.current.rotation.x = -(nextLThigh + nextLShin);
      }
      if (rFootRef.current) {
        rFootRef.current.rotation.x = -(nextRThigh + nextRShin);
      }

      // Compute exact vertical leg drop and lock rootRef.position.y so feet maintain floor contact (y = 0)
      if (rootRef.current) {
        const lDrop =
          THIGH_LEN * Math.cos(nextLThigh) + SHIN_LEN * Math.cos(nextLThigh + nextLShin);
        const rDrop =
          THIGH_LEN * Math.cos(nextRThigh) + SHIN_LEN * Math.cos(nextRThigh + nextRShin);
        const maxLegDrop = Math.max(lDrop, rDrop);
        rootRef.current.position.y = FOOT_SOLE_HEIGHT + maxLegDrop - HIP_LOCAL_Y;
      }
    }

    // Active Wrist & Finger Strike Kinematics (evaluated before desk clearance)
    const isTyping = characterPose === 'typing';
    const isMousePose = characterPose === 'mouse';
    const isRestingOnTable = characterPose === 'sitting' || characterPose === 'looking';

    if (lHandRef.current) {
      const targetWristX = isTyping
        ? 0.19 + Math.sin(t * 16.5) * 0.055
        : isRestingOnTable || isMousePose
          ? 0.12
          : 0.06;
      lHandRef.current.rotation.x = THREE.MathUtils.damp(
        lHandRef.current.rotation.x,
        targetWristX,
        18,
        delta,
      );
    }
    if (rHandRef.current) {
      const targetWristX = isTyping
        ? 0.19 + Math.cos(t * 18.2) * 0.055
        : isMousePose
          ? 0.15
          : isRestingOnTable
            ? 0.12
            : 0.06;
      rHandRef.current.rotation.x = THREE.MathUtils.damp(
        rHandRef.current.rotation.x,
        targetWristX,
        18,
        delta,
      );
    }

    for (let i = 0; i < 4; i++) {
      const lf = lFingerRefs.current[i];
      if (lf) {
        const strike = isTyping
          ? 0.42 + Math.max(0, Math.sin(t * (14.5 + i * 3.1) + i * 1.4)) * 0.42
          : isRestingOnTable || isMousePose
            ? 0.18
            : 0.28;
        lf.rotation.x = THREE.MathUtils.damp(lf.rotation.x, strike, 26, delta);
      }
      const rf = rFingerRefs.current[i];
      if (rf) {
        const strike = isTyping
          ? 0.42 + Math.max(0, Math.cos(t * (15.8 + i * 2.9) + i * 1.7)) * 0.42
          : isMousePose
            ? 0.35
            : isRestingOnTable
              ? 0.18
              : 0.28;
        rf.rotation.x = THREE.MathUtils.damp(rf.rotation.x, strike, 26, delta);
      }
    }

    // World-space Hand vs. Desk Collision Constraint (prevents hand-mesh intersection)
    if (rootRef.current) {
      rootRef.current.updateMatrixWorld(true);

      const enforceDeskClearance = (
        shoulder: THREE.Group | null,
        elbow: THREE.Group | null,
        markers: (THREE.Object3D | null)[],
      ) => {
        if (!shoulder || !elbow) return;
        let maxDeficit = 0;
        for (const marker of markers) {
          if (!marker) continue;
          marker.getWorldPosition(tmpVec);
          const minY = getDeskSurfaceMinY(tmpVec.x, tmpVec.z);
          if (minY !== null && tmpVec.y < minY) {
            maxDeficit = Math.max(maxDeficit, minY - tmpVec.y);
          }
        }
        if (maxDeficit > 0.0005) {
          const liftRad = Math.asin(THREE.MathUtils.clamp(maxDeficit / 0.238, 0, 0.85));
          elbow.rotation.x = THREE.MathUtils.clamp(
            elbow.rotation.x - liftRad,
            -2.25,
            -0.08,
          );
          if (maxDeficit > 0.04) {
            shoulder.rotation.x = THREE.MathUtils.clamp(
              shoulder.rotation.x - liftRad * 0.35,
              -2.6,
              0.45,
            );
          }
        }
      };

      enforceDeskClearance(lShoulderRef.current, lElbowRef.current, [
        lWristMarkerRef.current,
        lPalmMarkerRef.current,
        lTipMarkerRef.current,
      ]);
      enforceDeskClearance(rShoulderRef.current, rElbowRef.current, [
        rWristMarkerRef.current,
        rPalmMarkerRef.current,
        rTipMarkerRef.current,
      ]);

      rootRef.current.updateMatrixWorld(true);
    }

    const blinkCycle = t % 4.1;
    const blinkAmt = blinkCycle > 3.96 ? 1 : 0;
    if (lEyelidRef.current) {
      lEyelidRef.current.scale.y = THREE.MathUtils.damp(
        lEyelidRef.current.scale.y,
        blinkAmt ? 1.0 : 0.16,
        24,
        delta,
      );
    }
    if (rEyelidRef.current) {
      rEyelidRef.current.scale.y = THREE.MathUtils.damp(
        rEyelidRef.current.scale.y,
        blinkAmt ? 1.0 : 0.16,
        24,
        delta,
      );
    }
  });

  if (customCharacterUrl) {
    return (
      <Suspense fallback={null}>
        <CustomGLBCharacter url={customCharacterUrl} />
      </Suspense>
    );
  }

  return (
    <group
      ref={rootRef}
      position={[0, 0.48, 0.6]}
      rotation={[0, Math.PI, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setActiveWorkspace('about');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHoveredTarget({
          id: 'developer-character',
          label: 'Olabode Olaniyi David',
          hint: 'Click for Profile, Animations & Custom GLB Slot',
        });
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHoveredTarget(null);
      }}
    >
      {/* Contoured Pelvis & Hip Capsule */}
      <mesh position={[0, 0.035, 0]} scale={[1.22, 0.72, 0.85]} material={materials.trousers} castShadow>
        <sphereGeometry args={[0.132, 18, 14]} />
      </mesh>

      {/* Spine & Sculpted Upper Torso */}
      <group ref={spineRef} position={[0, 0.055, 0]}>
        <mesh geometry={geo.torsoGeo} material={materials.sweater} castShadow receiveShadow />

        <group ref={chestRef} position={[0, 0.25, 0]}>
          {/* Smooth Collar & Inner White Crewneck Tee Peek */}
          <mesh position={[0, 0.2, 0.006]} rotation={[Math.PI / 2 + 0.15, 0, 0]} material={materials.sweater}>
            <torusGeometry args={[0.068, 0.014, 12, 24]} />
          </mesh>
          <mesh position={[0, 0.21, 0.008]} rotation={[Math.PI / 2 + 0.15, 0, 0]} material={materials.innerTee}>
            <torusGeometry args={[0.058, 0.008, 10, 22]} />
          </mesh>

          {/* Neck & Unified Realistic Sculpted Head + Studio Cap */}
          <group ref={headRef} position={[0, 0.215, 0.006]}>
            <mesh geometry={geo.neckGeo} position={[0, 0, 0]} material={materials.skin} castShadow />

            {/* Unified Sculpted Cranium + Tapered Jaw + Texture-Mapped Beard/Brows/Lips */}
            <mesh
              geometry={geo.headGeo}
              position={[0, 0.168, 0.008]}
              material={materials.headSkin}
              castShadow
            />

            {/* Smooth Sculpted Nose Bridge */}
            <mesh
              geometry={geo.noseGeo}
              position={[0, 0.138, 0.095]}
              rotation={[-0.24, 0, 0]}
              material={materials.skin}
            />

            {/* Anatomically Angled Ears */}
            {[-0.08, 0.08].map((xEar, i) => (
              <mesh
                key={i}
                position={[xEar, 0.162, -0.004]}
                rotation={[0.18, i === 0 ? -0.15 : 0.15, i === 0 ? 0.14 : -0.14]}
                scale={[0.38, 1.05, 0.72]}
                material={materials.skin}
              >
                <sphereGeometry args={[0.02, 12, 10]} />
              </mesh>
            ))}

            {/* Inset Almond Eyes with Sclera, Dark Iris, and Blinking Eyelid */}
            {[-0.028, 0.028].map((ex, idx) => (
              <group key={idx} position={[ex, 0.175, 0.0865]}>
                <mesh scale={[1.05, 0.72, 0.55]} material={materials.sclera}>
                  <sphereGeometry args={[0.011, 12, 10]} />
                </mesh>
                <mesh position={[0, 0, 0.0045]} material={materials.iris}>
                  <sphereGeometry args={[0.0062, 10, 10]} />
                </mesh>
                <mesh
                  ref={idx === 0 ? lEyelidRef : rEyelidRef}
                  position={[0, 0.0045, 0.001]}
                  scale={[1.12, 0.16, 0.68]}
                  material={materials.skin}
                >
                  <sphereGeometry args={[0.0115, 10, 8]} />
                </mesh>
              </group>
            ))}

            {/* Sculpted Studio Nose & Face Mask */}
            {wearingMask && (
              <group>
                <mesh
                  geometry={geo.maskGeo}
                  material={materials.maskFabric}
                  castShadow
                  receiveShadow
                />
                <mesh geometry={geo.maskNoseWireGeo} material={materials.maskNoseClip} />
                <mesh geometry={geo.maskStrapRGeo} material={materials.maskStrap} />
                <mesh geometry={geo.maskStrapLGeo} material={materials.maskStrap} />
              </group>
            )}

            {/* Architectural Eyeglasses */}
            {wearingGlasses && (
              <group>
                {([-1, 1] as const).map((sideSign) => (
                  <group
                    key={sideSign}
                    position={[sideSign * 0.03, 0.175, 0.105]}
                    rotation={[-0.04, sideSign * 0.08, 0]}
                  >
                    <mesh
                      geometry={geo.glassesRimGeo}
                      material={materials.glassesFrame}
                      castShadow
                    />
                    <mesh
                      geometry={geo.glassesLensGeo}
                      material={materials.glassesLens}
                      renderOrder={2}
                    />
                    {/* Subtle metallic endpiece hinge */}
                    <mesh
                      position={[sideSign * 0.0185, 0.0035, -0.0005]}
                      material={materials.glassesTrim}
                    >
                      <boxGeometry args={[0.0038, 0.0024, 0.0026]} />
                    </mesh>
                  </group>
                ))}
                {/* Contoured Nose Bridge */}
                <mesh geometry={geo.glassesBridgeGeo} material={materials.glassesFrame} />
                {/* Nose Pads */}
                {[-0.0095, 0.0095].map((px, i) => (
                  <mesh
                    key={i}
                    position={[px, 0.1715, 0.099]}
                    rotation={[0.2, i === 0 ? -0.35 : 0.35, 0]}
                    material={materials.glassesTrim}
                  >
                    <boxGeometry args={[0.0018, 0.0046, 0.0032]} />
                  </mesh>
                ))}
                {/* Sculpted Temple Arms */}
                <mesh geometry={geo.glassesTempleRGeo} material={materials.glassesFrame} />
                <mesh geometry={geo.glassesTempleLGeo} material={materials.glassesFrame} />
              </group>
            )}

            {/* Tailored Matte Charcoal Studio Baseball Cap */}
            <group position={[0, 0.194, 0.005]} rotation={[-0.08, 0, 0]}>
              {/* Sculpted 6-panel cap crown */}
              <mesh geometry={geo.capCrownGeo} material={materials.capFabric} castShadow />
              {/* Subtle top crown fabric button */}
              <mesh position={[0, 0.11, 0]} material={materials.capFabric}>
                <cylinderGeometry args={[0.008, 0.008, 0.005, 12]} />
              </mesh>
              {/* Curved stitched visor extending cleanly above the brow */}
              <mesh
                geometry={geo.brimGeo}
                position={[0, 0.006, 0.116]}
                rotation={[0.05, 0, 0]}
                material={materials.capFabric}
                castShadow
              />
              {/* Dark under-visor liner */}
              <mesh
                geometry={geo.brimGeo}
                position={[0, 0.004, 0.116]}
                rotation={[0.05, 0, 0]}
                scale={[0.98, 0.6, 0.98]}
                material={materials.capUndervisor}
              />
              {/* Minimalist warm bronze studio emblem on front panel */}
              <mesh position={[0, 0.044, 0.098]} rotation={[-0.25, 0, 0]} material={materials.capEmblem}>
                <boxGeometry args={[0.018, 0.007, 0.004]} />
              </mesh>
              {/* Rear strap & clasp */}
              <mesh position={[0, 0.008, -0.098]} material={materials.capUndervisor}>
                <boxGeometry args={[0.048, 0.013, 0.01]} />
              </mesh>
            </group>

            {/* Studio Headphones mounted cleanly over ears and cap crown */}
            {wearingHeadphones && (
              <group position={[0, 0.17, 0]}>
                <mesh position={[0, 0.125, 0]} castShadow>
                  <torusGeometry args={[0.114, 0.011, 12, 28, Math.PI]} />
                  <meshStandardMaterial color="#272a30" roughness={0.5} />
                </mesh>
                {[-0.104, 0.104].map((xCup, i) => (
                  <mesh key={i} position={[xCup, -0.004, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.04, 0.04, 0.03, 20]} />
                    <meshStandardMaterial color="#1d2026" roughness={0.42} metalness={0.35} />
                  </mesh>
                ))}
              </group>
            )}
          </group>

          {/* Left Arm Hierarchy (+X in local space -> world -X when facing desk) */}
          <group ref={lShoulderRef} position={[0.195, 0.175, 0]}>
            <mesh material={materials.sweater} castShadow>
              <sphereGeometry args={[0.052, 16, 14]} />
            </mesh>
            <mesh
              geometry={geo.upperArmGeo}
              position={[0, 0, 0]}
              rotation={[Math.PI, 0, 0]}
              material={materials.sweater}
              castShadow
            />
            <group ref={lElbowRef} position={[0, -0.24, 0]}>
              <mesh material={materials.sweater}>
                <sphereGeometry args={[0.036, 12, 10]} />
              </mesh>
              <mesh
                geometry={geo.forearmGeo}
                position={[0, 0, 0]}
                rotation={[Math.PI, 0, 0]}
                material={materials.sweater}
                castShadow
              />
              {/* Stainless Wristwatch on exposed wrist */}
              <mesh position={[0, -0.222, 0]} material={materials.watch}>
                <cylinderGeometry args={[0.026, 0.026, 0.012, 16]} />
              </mesh>
              <SculptedHand
                side="left"
                skinMaterial={materials.skin}
                handRef={lHandRef}
                fingerRefs={lFingerRefs}
                wristMarkerRef={lWristMarkerRef}
                palmMarkerRef={lPalmMarkerRef}
                tipMarkerRef={lTipMarkerRef}
              />
            </group>
          </group>

          {/* Right Arm Hierarchy (-X in local space -> world +X toward mouse) */}
          <group ref={rShoulderRef} position={[-0.195, 0.175, 0]}>
            <mesh material={materials.sweater} castShadow>
              <sphereGeometry args={[0.052, 16, 14]} />
            </mesh>
            <mesh
              geometry={geo.upperArmGeo}
              position={[0, 0, 0]}
              rotation={[Math.PI, 0, 0]}
              material={materials.sweater}
              castShadow
            />
            <group ref={rElbowRef} position={[0, -0.24, 0]}>
              <mesh material={materials.sweater}>
                <sphereGeometry args={[0.036, 12, 10]} />
              </mesh>
              <mesh
                geometry={geo.forearmGeo}
                position={[0, 0, 0]}
                rotation={[Math.PI, 0, 0]}
                material={materials.sweater}
                castShadow
              />
              <SculptedHand
                side="right"
                skinMaterial={materials.skin}
                handRef={rHandRef}
                fingerRefs={rFingerRefs}
                wristMarkerRef={rWristMarkerRef}
                palmMarkerRef={rPalmMarkerRef}
                tipMarkerRef={rTipMarkerRef}
              />

              {/* Ceramic Coffee Mug held in right hand during drinking animation */}
              {characterPose === 'drinking' && (
                <group position={[0, -0.285, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.042, 0.038, 0.096, 20]} />
                    <meshStandardMaterial color="#d8d1c5" roughness={0.62} />
                  </mesh>
                  <mesh position={[0, 0.038, 0]}>
                    <cylinderGeometry args={[0.036, 0.036, 0.004, 18]} />
                    <meshStandardMaterial color="#2e1b10" roughness={0.2} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>

      {/* Left Leg Hierarchy (+X in local space -> world -X) */}
      <group ref={lThighRef} position={[0.095, HIP_LOCAL_Y, 0]}>
        <mesh material={materials.trousers}>
          <sphereGeometry args={[0.07, 14, 12]} />
        </mesh>
        <mesh
          geometry={geo.thighGeo}
          position={[0, 0, 0]}
          rotation={[Math.PI, 0, 0]}
          material={materials.trousers}
          castShadow
        />
        <group ref={lShinRef} position={[0, -THIGH_LEN, 0]}>
          <mesh material={materials.trousers}>
            <sphereGeometry args={[0.05, 14, 12]} />
          </mesh>
          <mesh
            geometry={geo.shinGeo}
            position={[0, 0, 0]}
            rotation={[Math.PI, 0, 0]}
            material={materials.trousers}
            castShadow
          />
          {/* Articulated Ankle & Sneaker Group (kept flat on floor y = 0) */}
          <group ref={lFootRef} position={[0, -SHIN_LEN, 0]}>
            <group position={[0, -0.014, 0.042]}>
              <mesh position={[0, 0.002, 0]} scale={[0.92, 0.65, 1.9]} material={materials.shoeUpper} castShadow>
                <capsuleGeometry args={[0.046, 0.055, 6, 12]} />
              </mesh>
              <mesh position={[0, -0.022, 0]} material={materials.shoeSole} castShadow>
                <boxGeometry args={[0.094, 0.022, 0.215]} />
              </mesh>
              <mesh position={[0, 0.012, -0.088]} material={materials.shoeAccent}>
                <boxGeometry args={[0.072, 0.032, 0.025]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* Right Leg Hierarchy (-X in local space -> world +X) */}
      <group ref={rThighRef} position={[-0.095, HIP_LOCAL_Y, 0]}>
        <mesh material={materials.trousers}>
          <sphereGeometry args={[0.07, 14, 12]} />
        </mesh>
        <mesh
          geometry={geo.thighGeo}
          position={[0, 0, 0]}
          rotation={[Math.PI, 0, 0]}
          material={materials.trousers}
          castShadow
        />
        <group ref={rShinRef} position={[0, -THIGH_LEN, 0]}>
          <mesh material={materials.trousers}>
            <sphereGeometry args={[0.05, 14, 12]} />
          </mesh>
          <mesh
            geometry={geo.shinGeo}
            position={[0, 0, 0]}
            rotation={[Math.PI, 0, 0]}
            material={materials.trousers}
            castShadow
          />
          <group ref={rFootRef} position={[0, -SHIN_LEN, 0]}>
            <group position={[0, -0.014, 0.042]}>
              <mesh position={[0, 0.002, 0]} scale={[0.92, 0.65, 1.9]} material={materials.shoeUpper} castShadow>
                <capsuleGeometry args={[0.046, 0.055, 6, 12]} />
              </mesh>
              <mesh position={[0, -0.022, 0]} material={materials.shoeSole} castShadow>
                <boxGeometry args={[0.094, 0.022, 0.215]} />
              </mesh>
              <mesh position={[0, 0.012, -0.088]} material={materials.shoeAccent}>
                <boxGeometry args={[0.072, 0.032, 0.025]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
