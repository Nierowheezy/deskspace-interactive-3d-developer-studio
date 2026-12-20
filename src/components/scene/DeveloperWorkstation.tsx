import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import {
  DraggableObjectId,
  useStudioStore,
} from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';
import {
  createCVSheetTexture,
  createFeltTexture,
  createKeycapLegendTexture,
  createNotebookPageTexture,
  createPhoneScreenTexture,
  createWoodTexture,
  drawMainMonitorScreen,
  drawSecondaryMonitorScreen,
} from '../../three/proceduralTextures';

interface KeySpec {
  label: string;
  x: number;
  z: number;
  w: number;
  accent?: boolean;
  dark?: boolean;
}

function buildKeyboardLayout(): KeySpec[] {
  const keys: KeySpec[] = [];
  const keyPitch = 0.019;
  const row0 = ['ESC', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'BACK'];
  const row1 = ['TAB', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'];
  const row2 = ['CAPS', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'ENTER'];
  const row3 = ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'UP'];
  const row4 = ['CTRL', 'OPT', 'CMD', 'SPACE', 'CMD', 'FN', 'LEFT', 'DOWN', 'RIGHT'];

  const rows: { items: string[]; z: number; widths?: Record<string, number> }[] = [
    { items: row0, z: -0.038, widths: { BACK: 1.8 } },
    { items: row1, z: -0.019, widths: { TAB: 1.4, '\\': 1.4 } },
    { items: row2, z: 0.0, widths: { CAPS: 1.65, ENTER: 2.05 } },
    { items: row3, z: 0.019, widths: { SHIFT: 2.15, UP: 1.0 } },
    { items: row4, z: 0.038, widths: { SPACE: 5.6, CTRL: 1.2, CMD: 1.2 } },
  ];

  rows.forEach((row) => {
    const totalUnits = row.items.reduce(
      (sum, k) => sum + (row.widths?.[k] ?? 1.0),
      0,
    );
    let cursor = -(totalUnits * keyPitch) / 2;
    row.items.forEach((label) => {
      const unitW = row.widths?.[label] ?? 1.0;
      const w = unitW * keyPitch - 0.0022;
      const centerX = cursor + (unitW * keyPitch) / 2;
      cursor += unitW * keyPitch;
      keys.push({
        label,
        x: centerX,
        z: row.z,
        w,
        accent: label === 'ENTER' || label === 'ESC',
        dark:
          label.length > 1 &&
          label !== 'ENTER' &&
          label !== 'ESC' &&
          label !== 'SPACE',
      });
    });
  });

  return keys;
}

const _rgbKeyColor = new THREE.Color();
const _rgbPlateColor = new THREE.Color();

function Keycap({
  spec,
  pressedAt,
  typingActive,
  onPress,
}: {
  spec: KeySpec;
  pressedAt: number;
  typingActive: boolean;
  onPress: (label: string) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const texture = useMemo(
    () => createKeycapLegendTexture(spec.label, spec.accent, spec.dark),
    [spec.label, spec.accent, spec.dark],
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame(({ clock }, rawDelta) => {
    if (!meshRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const now = performance.now();
    const pressAge = pressedAt > 0 ? now - pressedAt : 9999;
    const isPressed = pressAge < 155;
    const pressTrail = pressAge < 420 ? 1 - pressAge / 420 : 0;

    const targetY = isPressed ? 0.0102 : 0.0145;
    meshRef.current.position.y = THREE.MathUtils.damp(
      meshRef.current.position.y,
      targetY,
      30,
      delta,
    );

    if (matRef.current) {
      const t = clock.getElapsedTime();
      // Diagonal spatial wave across keycap matrix
      const spatialPhase = (spec.x + 0.16) * 2.8 + (spec.z + 0.05) * 3.6;

      if (isPressed || pressTrail > 0.05) {
        // Crisp keystroke burst highlight transitioning into RGB wave
        const hue = (t * 0.28 + spatialPhase * 0.22) % 1;
        _rgbKeyColor.setHSL(hue, 0.9, 0.62);
        matRef.current.emissive.lerp(_rgbKeyColor, Math.min(1, delta * 18));
        const burstIntensity = isPressed ? 1.25 : 0.45 + pressTrail * 0.65;
        matRef.current.emissiveIntensity = THREE.MathUtils.damp(
          matRef.current.emissiveIntensity,
          burstIntensity,
          24,
          delta,
        );
      } else if (typingActive) {
        // Active typing state: flowing rainbow RGB wave + typing cadence pulse
        const hue = ((t * 0.24 - spatialPhase * 0.19) % 1 + 1) % 1;
        const pulse = 0.72 + 0.28 * Math.sin(t * 7.2 + spatialPhase * 2.4);
        _rgbKeyColor.setHSL(hue, 0.86, 0.54);
        matRef.current.emissive.lerp(_rgbKeyColor, Math.min(1, delta * 10));
        matRef.current.emissiveIntensity = THREE.MathUtils.damp(
          matRef.current.emissiveIntensity,
          0.32 + pulse * 0.24,
          14,
          delta,
        );
      } else {
        // Idle state: subtle warm-amber to cool-slate breathing glow
        const breathe = 0.5 + 0.5 * Math.sin(t * 1.4 + spatialPhase * 0.5);
        const hue = 0.08 + breathe * 0.06;
        _rgbKeyColor.setHSL(hue, 0.45, 0.42);
        matRef.current.emissive.lerp(_rgbKeyColor, Math.min(1, delta * 6));
        matRef.current.emissiveIntensity = THREE.MathUtils.damp(
          matRef.current.emissiveIntensity,
          0.06 + breathe * 0.05,
          8,
          delta,
        );
      }
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[spec.x, 0.0145, spec.z]}
      castShadow
      onPointerDown={(e) => {
        e.stopPropagation();
        onPress(spec.label);
      }}
    >
      <boxGeometry args={[spec.w, 0.0075, 0.0155]} />
      <meshStandardMaterial
        ref={matRef}
        map={texture}
        roughness={0.55}
        metalness={0.05}
        emissive="#000000"
        emissiveIntensity={0}
      />
    </mesh>
  );
}

/**
 * Curved 49" Ultrawide Screen Plane geometry builder (concave arc toward +Z viewer).
 */
function createCurvedScreenGeometry(
  width: number,
  height: number,
  radius: number,
  segments = 32,
): THREE.BufferGeometry {
  const arcAngle = width / radius;
  const geom = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const theta = (x / width) * arcAngle;
    const newX = Math.sin(theta) * radius;
    const newZ = radius - Math.cos(theta) * radius;
    pos.setX(i, newX);
    pos.setZ(i, newZ);
  }
  geom.computeVertexNormals();
  return geom;
}

export function DeveloperWorkstation() {
  const { camera, gl } = useThree();

  const drawerLeftOpen = useStudioStore((s) => s.drawerLeftOpen);
  const drawerRightOpen = useStudioStore((s) => s.drawerRightOpen);
  const toggleDrawer = useStudioStore((s) => s.toggleDrawer);

  const objectPositions = useStudioStore((s) => s.objectPositions);
  const setObjectPosition = useStudioStore((s) => s.setObjectPosition);
  const selectedPropId = useStudioStore((s) => s.selectedPropId);
  const setSelectedPropId = useStudioStore((s) => s.setSelectedPropId);
  const setIsDraggingProp = useStudioStore((s) => s.setIsDraggingProp);

  const pressedKeys = useStudioStore((s) => s.pressedKeys);
  const triggerKeyPress = useStudioStore((s) => s.triggerKeyPress);
  const terminalLines = useStudioStore((s) => s.terminalLines);
  const lastTypedKey = useStudioStore((s) => s.lastTypedKey);

  const agentEvents = useStudioStore((s) => s.agentEvents);
  const agentModeActive = useStudioStore((s) => s.agentModeActive);
  const timeOfDay = useStudioStore((s) => s.timeOfDay);
  const weather = useStudioStore((s) => s.weather);

  const deskLampOn = useStudioStore((s) => s.deskLampOn);
  const deskLampMode = useStudioStore((s) => s.deskLampMode);
  const toggleDeskLamp = useStudioStore((s) => s.toggleDeskLamp);

  const wearingHeadphones = useStudioStore((s) => s.wearingHeadphones);
  const toggleHeadphones = useStudioStore((s) => s.toggleHeadphones);

  const characterPose = useStudioStore((s) => s.characterPose);
  const triggerCoffeeDrink = useStudioStore((s) => s.triggerCoffeeDrink);
  const setCharacterPose = useStudioStore((s) => s.setCharacterPose);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const setRadioWidgetExpanded = useStudioStore((s) => s.setRadioWidgetExpanded);
  const setHudVisible = useStudioStore((s) => s.setHudVisible);
  const radioPlaying = useStudioStore((s) => s.radioPlaying);
  const radioStatus = useStudioStore((s) => s.radioStatus);
  const toggleRadioPlay = useStudioStore((s) => s.toggleRadioPlay);
  const setHoveredTarget = useStudioStore((s) => s.setHoveredTarget);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);

  const leftDrawerRef = useRef<THREE.Group>(null);
  const rightDrawerRef = useRef<THREE.Group>(null);
  const wooferRefs = useRef<(THREE.Mesh | null)[]>([]);
  const acousticRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const acousticRingMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const rgbPlateMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rgbUnderglowMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Desk plane ray-drag state
  const activeDragRef = useRef<{
    id: DraggableObjectId;
    startPointerX: number;
    startPointerY: number;
    moved: boolean;
    offset: THREE.Vector3;
  } | null>(null);
  const deskPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.75), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointerNdc = useMemo(() => new THREE.Vector2(), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);

  // Textures
  const deskWalnutTex = useMemo(() => {
    const t = createWoodTexture('#5c3f28', '#332012', 4, 8);
    t.repeat.set(2, 1);
    return t;
  }, []);
  const feltMatTex = useMemo(() => createFeltTexture('#2b2f36', '#1c1f24'), []);
  const phoneTex = useMemo(() => createPhoneScreenTexture(), []);
  const notebookTex = useMemo(() => createNotebookPageTexture(), []);
  const cvSheetTex = useMemo(() => createCVSheetTexture(), []);
  const lastDragMovedRef = useRef(false);

  // Dynamic 49" Curved Main Monitor CanvasTexture
  const mainScreenCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 512;
    return c;
  }, []);
  const mainScreenTex = useMemo(() => {
    const t = new THREE.CanvasTexture(mainScreenCanvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [mainScreenCanvas]);

  // Dynamic 27" Vertical Secondary Monitor CanvasTexture
  const secScreenCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    return c;
  }, []);
  const secScreenTex = useMemo(() => {
    const t = new THREE.CanvasTexture(secScreenCanvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [secScreenCanvas]);

  // Redraw Main Monitor when terminal/keystrokes/time change
  useEffect(() => {
    drawMainMonitorScreen(mainScreenCanvas, terminalLines, lastTypedKey, timeOfDay);
    mainScreenTex.needsUpdate = true;
  }, [mainScreenCanvas, mainScreenTex, terminalLines, lastTypedKey, timeOfDay]);

  // Redraw Secondary Monitor when agent events or atmosphere change
  useEffect(() => {
    drawSecondaryMonitorScreen(
      secScreenCanvas,
      agentEvents,
      agentModeActive,
      timeOfDay,
      weather,
    );
    secScreenTex.needsUpdate = true;
  }, [secScreenCanvas, secScreenTex, agentEvents, agentModeActive, timeOfDay, weather]);

  // Cleanup GPU textures
  useEffect(() => {
    return () => {
      deskWalnutTex.dispose();
      feltMatTex.dispose();
      phoneTex.dispose();
      notebookTex.dispose();
      cvSheetTex.dispose();
      mainScreenTex.dispose();
      secScreenTex.dispose();
    };
  }, [
    deskWalnutTex,
    feltMatTex,
    phoneTex,
    notebookTex,
    cvSheetTex,
    mainScreenTex,
    secScreenTex,
  ]);

  // Curved geometry for 49" monitor panel & chassis
  const curvedScreenGeo = useMemo(
    () => createCurvedScreenGeometry(1.16, 0.36, 1.55, 36),
    [],
  );
  const curvedBackingGeo = useMemo(
    () => createCurvedScreenGeometry(1.185, 0.382, 1.565, 36),
    [],
  );

  // Braided USB-C / power cable curves
  const cableCurves = useMemo(() => {
    const kbCable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.76, 0.095),
      new THREE.Vector3(0, 0.755, -0.04),
      new THREE.Vector3(0.02, 0.74, -0.25),
      new THREE.Vector3(0.04, 0.65, -0.34),
    ]);
    const ssdCable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.54, 0.758, -0.14),
      new THREE.Vector3(-0.46, 0.754, -0.24),
      new THREE.Vector3(-0.22, 0.752, -0.32),
      new THREE.Vector3(-0.08, 0.66, -0.35),
    ]);
    return {
      kbGeo: new THREE.TubeGeometry(kbCable, 20, 0.0032, 8, false),
      ssdGeo: new THREE.TubeGeometry(ssdCable, 20, 0.0028, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      curvedScreenGeo.dispose();
      curvedBackingGeo.dispose();
      cableCurves.kbGeo.dispose();
      cableCurves.ssdGeo.dispose();
    };
  }, [curvedScreenGeo, curvedBackingGeo, cableCurves]);

  const keyboardKeys = useMemo(() => buildKeyboardLayout(), []);

  // Global window drag listeners for smooth desk object repositioning
  useEffect(() => {
    const onPointerMove = (ev: PointerEvent) => {
      const drag = activeDragRef.current;
      if (!drag) return;
      const dist = Math.hypot(ev.clientX - drag.startPointerX, ev.clientY - drag.startPointerY);
      if (dist > 4) drag.moved = true;

      const rect = gl.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      if (raycaster.ray.intersectPlane(deskPlane, hitPoint)) {
        const rawX = hitPoint.x + drag.offset.x;
        const rawZ = hitPoint.z + drag.offset.z;

        // Sensible desk movement bounds so objects stay on the desk surface
        const bounds =
          drag.id === 'mouse'
            ? { minX: 0.12, maxX: 0.45, minZ: 0.0, maxZ: 0.30 }
            : { minX: -0.92, maxX: 0.92, minZ: -0.34, maxZ: 0.34 };

        const clampedX = THREE.MathUtils.clamp(rawX, bounds.minX, bounds.maxX);
        const clampedZ = THREE.MathUtils.clamp(rawZ, bounds.minZ, bounds.maxZ);
        setObjectPosition(drag.id, { x: clampedX, z: clampedZ });

        if (drag.id === 'mouse' && characterPose !== 'mouse') {
          setCharacterPose('mouse');
        }
      }
    };

    const onPointerUp = () => {
      if (activeDragRef.current) {
        lastDragMovedRef.current = activeDragRef.current.moved;
        activeDragRef.current = null;
        setIsDraggingProp(false);
        document.body.style.cursor = 'auto';
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [
    camera,
    deskPlane,
    gl.domElement,
    hitPoint,
    pointerNdc,
    raycaster,
    setIsDraggingProp,
    setObjectPosition,
    characterPose,
    setCharacterPose,
  ]);

  const startPropDrag = useCallback(
    (id: DraggableObjectId, e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      lastDragMovedRef.current = false;
      const current = objectPositions[id];
      const offset = new THREE.Vector3(current.x - e.point.x, 0, current.z - e.point.z);
      activeDragRef.current = {
        id,
        startPointerX: e.nativeEvent.clientX,
        startPointerY: e.nativeEvent.clientY,
        moved: false,
        offset,
      };
      setSelectedPropId(id);
      setIsDraggingProp(true);
      document.body.style.cursor = 'grabbing';
    },
    [objectPositions, setIsDraggingProp, setSelectedPropId],
  );

  // Animate sliding desk drawers & live speaker radio sound visuals
  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (leftDrawerRef.current) {
      leftDrawerRef.current.position.z = THREE.MathUtils.damp(
        leftDrawerRef.current.position.z,
        drawerLeftOpen ? 0.28 : 0,
        10,
        delta,
      );
    }
    if (rightDrawerRef.current) {
      rightDrawerRef.current.position.z = THREE.MathUtils.damp(
        rightDrawerRef.current.position.z,
        drawerRightOpen ? 0.28 : 0,
        10,
        delta,
      );
    }

    const radioAudioActive = radioPlaying && radioStatus === 'playing' && soundEnabled;
    const t = clock.getElapsedTime();
    const beat =
      0.55 +
      0.28 * Math.sin(t * 9.5) +
      0.17 * Math.sin(t * 17.2 + 0.8);

    for (let i = 0; i < 2; i++) {
      const woofer = wooferRefs.current[i];
      if (woofer) {
        const targetZ = radioAudioActive ? 0.08 + beat * 0.004 : 0.08;
        woofer.position.z = THREE.MathUtils.damp(woofer.position.z, targetZ, 26, delta);
      }
      const ring = acousticRingRefs.current[i];
      if (ring) {
        const targetScale = radioAudioActive ? 1 + beat * 0.16 : 0.92;
        const s = THREE.MathUtils.damp(ring.scale.x, targetScale, 18, delta);
        ring.scale.set(s, s, 1);
      }
      const ringMat = acousticRingMatRefs.current[i];
      if (ringMat) {
        const targetOp = radioAudioActive ? 0.35 + beat * 0.48 : 0;
        ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, targetOp, 14, delta);
        ringMat.emissiveIntensity = radioAudioActive ? 0.85 + beat * 0.9 : 0;
      }
    }

    // Dynamic Mechanical Keyboard RGB Switch-Plate & Underglow Lighting
    const isTyping = characterPose === 'typing';
    const plateHue = isTyping ? (t * 0.24) % 1 : 0.09 + 0.04 * Math.sin(t * 0.8);
    _rgbPlateColor.setHSL(plateHue, isTyping ? 0.88 : 0.48, isTyping ? 0.55 : 0.44);

    if (rgbPlateMatRef.current) {
      rgbPlateMatRef.current.emissive.lerp(_rgbPlateColor, Math.min(1, delta * 10));
      const typingPulse = isTyping ? 0.72 + 0.25 * Math.sin(t * 11.5) : 0.14 + 0.05 * Math.sin(t * 1.4);
      rgbPlateMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        rgbPlateMatRef.current.emissiveIntensity,
        typingPulse,
        14,
        delta,
      );
    }

    if (rgbUnderglowMatRef.current) {
      rgbUnderglowMatRef.current.emissive.lerp(_rgbPlateColor, Math.min(1, delta * 10));
      const underPulse = isTyping ? 0.85 + 0.3 * Math.cos(t * 9.0) : 0.18 + 0.06 * Math.sin(t * 1.4);
      rgbUnderglowMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        rgbUnderglowMatRef.current.emissiveIntensity,
        underPulse,
        12,
        delta,
      );
    }
  });

  const handleKeyPress = useCallback(
    (label: string) => {
      triggerKeyPress(label, true);
      studioAudio.playKeyClick(soundEnabled, label.length);
    },
    [soundEnabled, triggerKeyPress],
  );

  const mousePos = objectPositions.mouse;
  const mugPos = objectPositions.mug;
  const ssdPos = objectPositions.ssd;
  const notebookPos = objectPositions.notebook;
  const phonePos = objectPositions.phone;
  const cvPos = objectPositions.cv;
  const isDrinking = characterPose === 'drinking';

  return (
    <group>
      {/* Solid Walnut Architectural Desk Top (top surface at y = 0.75) */}
      <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.04, 0.85]} />
        <meshStandardMaterial map={deskWalnutTex} roughness={0.48} metalness={0.04} />
      </mesh>

      {/* Matte Steel Trestle Frame & Legs */}
      {[-0.88, 0.88].map((xLeg, idx) => (
        <group key={idx} position={[xLeg, 0, 0]}>
          {/* Front & rear vertical columns */}
          <mesh position={[0, 0.355, -0.32]} castShadow>
            <boxGeometry args={[0.045, 0.71, 0.045]} />
            <meshStandardMaterial color="#1d2026" metalness={0.8} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.355, 0.32]} castShadow>
            <boxGeometry args={[0.045, 0.71, 0.045]} />
            <meshStandardMaterial color="#1d2026" metalness={0.8} roughness={0.32} />
          </mesh>
          {/* Floor runner */}
          <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.055, 0.03, 0.74]} />
            <meshStandardMaterial color="#1d2026" metalness={0.8} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Under-Desk Cable Management Tray */}
      <mesh position={[0, 0.64, -0.34]} castShadow>
        <boxGeometry args={[1.35, 0.06, 0.11]} />
        <meshStandardMaterial color="#181b20" metalness={0.65} roughness={0.4} />
      </mesh>

      {/* Interactive Under-Desk Sliding Drawers (Left & Right) */}
      {/* Left Drawer */}
      <group
        ref={leftDrawerRef}
        position={[-0.62, 0.65, 0]}
        onClick={(e) => {
          e.stopPropagation();
          toggleDrawer('left');
          studioAudio.playSwitchClick(soundEnabled, !drawerLeftOpen);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'drawer-left',
            label: 'Left Desk Drawer',
            hint: drawerLeftOpen ? 'Click to close drawer' : 'Click to open drawer',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        <mesh position={[0, 0, 0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.095, 0.44]} />
          <meshStandardMaterial map={deskWalnutTex} roughness={0.55} />
        </mesh>
        {/* Brushed Aluminum Handle */}
        <mesh position={[0, 0, 0.41]}>
          <boxGeometry args={[0.12, 0.014, 0.016]} />
          <meshStandardMaterial color="#b4bac2" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Inside items visible when open */}
        <mesh position={[-0.08, 0.02, 0.18]}>
          <boxGeometry args={[0.14, 0.02, 0.22]} />
          <meshStandardMaterial color="#2b303a" roughness={0.7} />
        </mesh>
      </group>

      {/* Right Drawer */}
      <group
        ref={rightDrawerRef}
        position={[0.62, 0.65, 0]}
        onClick={(e) => {
          e.stopPropagation();
          toggleDrawer('right');
          studioAudio.playSwitchClick(soundEnabled, !drawerRightOpen);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'drawer-right',
            label: 'Right Desk Drawer',
            hint: drawerRightOpen ? 'Click to close drawer' : 'Click to open drawer',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        <mesh position={[0, 0, 0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.095, 0.44]} />
          <meshStandardMaterial map={deskWalnutTex} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.41]}>
          <boxGeometry args={[0.12, 0.014, 0.016]} />
          <meshStandardMaterial color="#b4bac2" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0.05, 0.02, 0.18]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color="#c9935b" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* Wool Felt Desk Mat */}
      <mesh position={[0.03, 0.7515, 0.14]} receiveShadow>
        <boxGeometry args={[0.92, 0.003, 0.4]} />
        <meshStandardMaterial map={feltMatTex} roughness={0.94} />
      </mesh>

      {/* Braided Desk Cables */}
      <mesh geometry={cableCurves.kbGeo} castShadow>
        <meshStandardMaterial color="#20242a" roughness={0.7} />
      </mesh>
      <mesh geometry={cableCurves.ssdGeo} castShadow>
        <meshStandardMaterial color="#2a2f36" roughness={0.65} />
      </mesh>

      {/* 49" Curved Ultrawide Main Monitor */}
      <group
        position={[0.06, 0.75, -0.26]}
        onClick={(e) => {
          e.stopPropagation();
          setActiveWorkspace('main-monitor');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'main-monitor',
            label: '49" Curved Ultrawide Display',
            hint: 'Click to open Developer OS & Portfolio',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Brushed aluminum base foot */}
        <mesh position={[0, 0.008, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.014, 0.22]} />
          <meshStandardMaterial color="#b8bec6" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Tapered vertical aluminum neck */}
        <mesh position={[0, 0.22, -0.05]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.075, 0.42, 0.035]} />
          <meshStandardMaterial color="#b8bec6" metalness={0.88} roughness={0.24} />
        </mesh>
        {/* Curved Backing Chassis */}
        <mesh
          geometry={curvedBackingGeo}
          position={[0, 0.37, 0.02]}
          castShadow
        >
          <meshStandardMaterial color="#1a1d22" metalness={0.5} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        {/* Live Glowing Display Panel */}
        <mesh geometry={curvedScreenGeo} position={[0, 0.37, 0.028]}>
          <meshStandardMaterial
            map={mainScreenTex}
            emissiveMap={mainScreenTex}
            emissive="#ffffff"
            emissiveIntensity={0.68}
            roughness={0.18}
            metalness={0.05}
          />
        </mesh>
      </group>

      {/* 27" Vertical Secondary Monitor */}
      <group
        position={[-0.72, 0.75, -0.19]}
        rotation={[0, 0.34, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setActiveWorkspace('secondary-monitor');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'secondary-monitor',
            label: 'Vertical Telemetry & Agent Monitor',
            hint: 'Click to inspect System Telemetry & AI Agent Activity',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.014, 0.18]} />
          <meshStandardMaterial color="#252930" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.26, -0.04]} castShadow>
          <cylinderGeometry args={[0.016, 0.018, 0.5, 14]} />
          <meshStandardMaterial color="#252930" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Vertical monitor chassis */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.35, 0.61, 0.022]} />
          <meshStandardMaterial color="#16191e" metalness={0.45} roughness={0.36} />
        </mesh>
        {/* Vertical screen */}
        <mesh position={[0, 0.42, 0.012]}>
          <planeGeometry args={[0.325, 0.585]} />
          <meshStandardMaterial
            map={secScreenTex}
            emissiveMap={secScreenTex}
            emissive="#ffffff"
            emissiveIntensity={0.62}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* 65% Aluminum Mechanical Keyboard (64 individually modeled keycaps) */}
      <group
        position={[-0.02, 0.753, 0.16]}
        rotation={[0.075, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'keyboard',
            label: '65% CNC Mechanical Keyboard',
            hint: 'Click individual keys or use your real keyboard to type',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* CNC Anodized Aluminum Case */}
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.315, 0.016, 0.112]} />
          <meshStandardMaterial color="#2b2f37" metalness={0.85} roughness={0.26} />
        </mesh>
        {/* RGB Switch Plate Diffuser */}
        <mesh position={[0, 0.014, 0]}>
          <boxGeometry args={[0.298, 0.004, 0.098]} />
          <meshStandardMaterial
            ref={rgbPlateMatRef}
            color="#181b21"
            emissive="#d4a373"
            emissiveIntensity={0.2}
            roughness={0.45}
          />
        </mesh>
        {/* Perimeter Case Underglow Accent Strip */}
        <mesh position={[0, 0.0025, 0]}>
          <boxGeometry args={[0.318, 0.0022, 0.115]} />
          <meshStandardMaterial
            ref={rgbUnderglowMatRef}
            color="#20242c"
            emissive="#d4a373"
            emissiveIntensity={0.22}
            roughness={0.3}
          />
        </mesh>
        {/* Brass rear accent strip */}
        <mesh position={[0, 0.01, -0.056]}>
          <boxGeometry args={[0.14, 0.006, 0.004]} />
          <meshStandardMaterial color="#c99b5b" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Individual Sculpted Keycaps */}
        {keyboardKeys.map((spec, idx) => (
          <Keycap
            key={`${spec.label}-${idx}`}
            spec={spec}
            pressedAt={pressedKeys[spec.label] ?? 0}
            typingActive={characterPose === 'typing'}
            onPress={handleKeyPress}
          />
        ))}
      </group>

      {/* Wireless Ergonomic Mouse (Clickable + Draggable on Desk Mat) */}
      <group
        position={[mousePos.x, mousePos.y, mousePos.z]}
        rotation={[0, mousePos.rotY, 0]}
        onPointerDown={(e) => startPropDrag('mouse', e)}
        onClick={(e) => {
          e.stopPropagation();
          setCharacterPose('mouse');
          studioAudio.playSwitchClick(soundEnabled, true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'grab';
          setHoveredTarget({
            id: 'mouse',
            label: 'Wireless Precision Mouse',
            hint: 'Drag across desk mat · Click to trigger mouse motion',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Ergonomic main body */}
        <mesh position={[0, 0.016, 0]} scale={[0.85, 0.55, 1.38]} castShadow>
          <sphereGeometry args={[0.036, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#262a31" roughness={0.42} metalness={0.18} />
        </mesh>
        {/* Left/Right click seam */}
        <mesh position={[0, 0.028, -0.02]}>
          <boxGeometry args={[0.002, 0.006, 0.034]} />
          <meshStandardMaterial color="#121417" roughness={0.8} />
        </mesh>
        {/* Machined Aluminum Scroll Wheel */}
        <mesh position={[0, 0.028, -0.022]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.007, 0.007, 0.006, 14]} />
          <meshStandardMaterial color="#b4bac2" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>

      {/* Studio Desk Speakers (Left & Right — Click for Nigerian Radio) */}
      {[
        { x: -0.9, z: -0.25, rotY: 0.28 },
        { x: 0.9, z: -0.25, rotY: -0.28 },
      ].map((spk, idx) => (
        <group
          key={idx}
          position={[spk.x, 0.75, spk.z]}
          rotation={[0, spk.rotY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            setHudVisible(true);
            setRadioWidgetExpanded(true);
            if (!radioPlaying) toggleRadioPlay();
            studioAudio.playSwitchClick(soundEnabled, true);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            setHoveredTarget({
              id: `desk-speaker-${idx}`,
              label: 'Studio Monitor Speakers · Nigeria Radio',
              hint: radioPlaying
                ? 'Click to open Lagos & Nigeria Radio Stations'
                : 'Click to tune in to Lagos & Nigeria Radio',
            });
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setHoveredTarget(null);
          }}
        >
          {/* Aluminum tilt isolation stand */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.11, 0.04, 0.13]} />
            <meshStandardMaterial color="#20242a" metalness={0.75} roughness={0.3} />
          </mesh>
          {/* Walnut & matte baffle enclosure */}
          <mesh position={[0, 0.14, 0]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.13, 0.21, 0.15]} />
            <meshStandardMaterial map={deskWalnutTex} roughness={0.52} />
          </mesh>
          {/* Front acoustic baffle */}
          <mesh position={[0, 0.14, 0.072]} rotation={[-0.08, 0, 0]}>
            <boxGeometry args={[0.12, 0.2, 0.012]} />
            <meshStandardMaterial color="#191c21" roughness={0.65} />
          </mesh>
          {/* Woofer cone */}
          <mesh
            ref={(el) => {
              wooferRefs.current[idx] = el;
            }}
            position={[0, 0.11, 0.08]}
            rotation={[Math.PI / 2 - 0.08, 0, 0]}
          >
            <cylinderGeometry args={[0.042, 0.032, 0.01, 20]} />
            <meshStandardMaterial color="#2c313a" roughness={0.45} metalness={0.2} />
          </mesh>
          {/* Animated acoustic sound ring around woofer when Nigerian radio plays */}
          <mesh
            ref={(el) => {
              acousticRingRefs.current[idx] = el;
            }}
            position={[0, 0.11, 0.084]}
            rotation={[-0.08, 0, 0]}
          >
            <torusGeometry args={[0.047, 0.0024, 8, 32]} />
            <meshStandardMaterial
              ref={(el) => {
                acousticRingMatRefs.current[idx] = el;
              }}
              color="#d4a373"
              emissive="#d4a373"
              emissiveIntensity={0}
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
          {/* Silk dome tweeter */}
          <mesh position={[0, 0.195, 0.08]} rotation={[Math.PI / 2 - 0.08, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.008, 16]} />
            <meshStandardMaterial color="#b08956" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Articulated Architect Desk Lamp */}
      <group
        position={[0.76, 0.75, -0.22]}
        onClick={(e) => {
          e.stopPropagation();
          toggleDeskLamp();
          studioAudio.playSwitchClick(soundEnabled, !deskLampOn);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'desk-lamp',
            label: 'Architect Desk Lamp',
            hint: `Click to toggle (${deskLampOn ? 'On' : 'Off'} · ${deskLampMode})`,
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Heavy weighted base */}
        <mesh position={[0, 0.014, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.085, 0.09, 0.028, 24]} />
          <meshStandardMaterial color="#1f2328" metalness={0.75} roughness={0.32} />
        </mesh>
        {/* Lower cantilever arm */}
        <mesh position={[-0.04, 0.22, 0.03]} rotation={[0.14, 0, 0.2]} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.42, 10]} />
          <meshStandardMaterial color="#282c33" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Elbow joint */}
        <mesh position={[-0.085, 0.42, 0.06]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.03, 14]} />
          <meshStandardMaterial color="#c49a6c" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Upper arm */}
        <mesh position={[-0.17, 0.47, 0.12]} rotation={[0.45, 0, 1.05]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.26, 10]} />
          <meshStandardMaterial color="#282c33" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Spun-aluminum shade & emissive diffuser */}
        <group position={[-0.24, 0.47, 0.18]} rotation={[0.25, 0, -0.25]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.03, 0.085, 0.11, 24]} />
            <meshStandardMaterial color="#1f2328" metalness={0.72} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.045, 0]}>
            <cylinderGeometry args={[0.068, 0.068, 0.012, 20]} />
            <meshStandardMaterial
              color={deskLampMode === 'warm' ? '#ffd9a8' : '#ebf4ff'}
              emissive={deskLampMode === 'warm' ? '#ffb35c' : '#cde4ff'}
              emissiveIntensity={deskLampOn ? 2.2 : 0.05}
              roughness={0.3}
            />
          </mesh>
        </group>
      </group>

      {/* Headphone Stand & Over-Ear Studio Headphones */}
      <group
        position={[-0.84, 0.75, 0.06]}
        rotation={[0, 0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          toggleHeadphones();
          studioAudio.playSwitchClick(soundEnabled, !wearingHeadphones);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'headphones',
            label: 'Studio Reference Headphones',
            hint: wearingHeadphones
              ? 'Click to remove headphones & pause Focus Mode'
              : 'Click to wear headphones & enter Focus Mode',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Stand base & stem */}
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.068, 0.016, 20]} />
          <meshStandardMaterial color="#1e2228" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.145, 0]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.27, 12]} />
          <meshStandardMaterial color="#b4bac2" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.055, 0.012, 0.045]} />
          <meshStandardMaterial color="#2a2d34" roughness={0.5} />
        </mesh>

        {/* Headphones rendered on stand only when developer is NOT wearing them */}
        {!wearingHeadphones && (
          <group position={[0, 0.20, 0]}>
            <mesh position={[0, 0.085, 0]} rotation={[0, 0, Math.PI]} castShadow>
              <torusGeometry args={[0.082, 0.01, 12, 28, Math.PI]} />
              <meshStandardMaterial color="#272a30" roughness={0.55} />
            </mesh>
            {[-0.082, 0.082].map((xCup, i) => (
              <mesh key={i} position={[xCup, 0.015, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.042, 0.042, 0.032, 20]} />
                <meshStandardMaterial color="#1e2127" roughness={0.42} metalness={0.35} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Ceramic Coffee Mug (Clickable to drink + Draggable on Desk) */}
      {!isDrinking && (
        <group
          position={[mugPos.x, mugPos.y, mugPos.z]}
          rotation={[0, mugPos.rotY, 0]}
          onPointerDown={(e) => startPropDrag('mug', e)}
          onClick={(e) => {
            e.stopPropagation();
            if (lastDragMovedRef.current) return;
            triggerCoffeeDrink();
            studioAudio.playCeramicClink(soundEnabled);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            setHoveredTarget({
              id: 'coffee-mug',
              label: 'Stoneware Coffee Mug',
              hint: 'Click for coffee break · Drag to reposition on desk',
            });
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setHoveredTarget(null);
          }}
        >
          {/* Matte ceramic body */}
          <mesh position={[0, 0.048, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.042, 0.038, 0.096, 22]} />
            <meshStandardMaterial color="#d8d1c5" roughness={0.62} />
          </mesh>
          {/* Coffee liquid surface */}
          <mesh position={[0, 0.086, 0]}>
            <cylinderGeometry args={[0.037, 0.037, 0.004, 20]} />
            <meshStandardMaterial color="#2e1b10" roughness={0.18} metalness={0.05} />
          </mesh>
          {/* Ceramic handle */}
          <mesh position={[0.044, 0.048, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
            <torusGeometry args={[0.025, 0.006, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#d8d1c5" roughness={0.62} />
          </mesh>
        </group>
      )}

      {/* Smartphone on MagSafe Aluminum Charging Dock */}
      <group
        position={[phonePos.x, phonePos.y, phonePos.z]}
        rotation={[0, phonePos.rotY, 0]}
        onPointerDown={(e) => startPropDrag('phone', e)}
        onClick={(e) => {
          e.stopPropagation();
          if (lastDragMovedRef.current) return;
          setActiveWorkspace('phone');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'smartphone',
            label: 'Smartphone on MagSafe Dock',
            hint: 'Click to view Contact & Notifications · Drag to move',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Dock base & arm */}
        <mesh position={[0, 0.006, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.042, 0.012, 20]} />
          <meshStandardMaterial color="#aeb4bc" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.048, -0.01]} rotation={[0.25, 0, 0]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.08, 12]} />
          <meshStandardMaterial color="#aeb4bc" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Phone chassis */}
        <group position={[0, 0.088, 0.006]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.072, 0.146, 0.009]} />
            <meshStandardMaterial color="#1f2329" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.066, 0.138]} />
            <meshStandardMaterial
              map={phoneTex}
              emissiveMap={phoneTex}
              emissive="#ffffff"
              emissiveIntensity={0.55}
              roughness={0.12}
            />
          </mesh>
        </group>
      </group>

      {/* Hardcover Engineering Notebook & Machined Fountain Pen */}
      <group
        position={[notebookPos.x, notebookPos.y, notebookPos.z]}
        rotation={[0, notebookPos.rotY, 0]}
        onPointerDown={(e) => startPropDrag('notebook', e)}
        onClick={(e) => {
          e.stopPropagation();
          if (lastDragMovedRef.current) return;
          setActiveWorkspace('notebook');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'notebook',
            label: 'Engineering Notebook',
            hint: 'Click to read developer notes · Drag to move',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Leather cover */}
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.165, 0.014, 0.22]} />
          <meshStandardMaterial color="#2a2826" roughness={0.72} />
        </mesh>
        {/* Top open page sheet */}
        <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.15, 0.205]} />
          <meshStandardMaterial map={notebookTex} roughness={0.85} />
        </mesh>
        {/* Machined brass/black pen resting beside notebook */}
        <mesh position={[0.105, 0.008, 0.01]} rotation={[Math.PI / 2, 0, 0.08]} castShadow>
          <cylinderGeometry args={[0.005, 0.005, 0.145, 10]} />
          <meshStandardMaterial color="#1f2226" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* External NVMe Code Drive (Click to open VS Code Snippets Editor + Drag to move) */}
      <group
        position={[ssdPos.x, ssdPos.y, ssdPos.z]}
        rotation={[0, ssdPos.rotY, 0]}
        onPointerDown={(e) => startPropDrag('ssd', e)}
        onClick={(e) => {
          e.stopPropagation();
          if (lastDragMovedRef.current) return;
          setSelectedPropId(selectedPropId === 'ssd' ? null : 'ssd');
          setActiveWorkspace('code-editor');
          studioAudio.playSwitchClick(soundEnabled, true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'external-ssd',
            label: 'NVMe Code Drive · VS Code Snippets',
            hint: 'Click to open VS Code Editor & Snippets · Drag to move',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.068, 0.014, 0.115]} />
          <meshStandardMaterial color="#3c424b" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Tiny status LED */}
        <mesh position={[0.022, 0.0155, 0.042]}>
          <boxGeometry args={[0.006, 0.002, 0.006]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Printed A4 Curriculum Vitae Stack on Desk (Pick up to read & Drag to move) */}
      <group
        position={[cvPos.x, cvPos.y, cvPos.z]}
        rotation={[0, cvPos.rotY, 0]}
        onPointerDown={(e) => startPropDrag('cv', e)}
        onClick={(e) => {
          e.stopPropagation();
          if (lastDragMovedRef.current) return;
          setActiveWorkspace('cv');
          studioAudio.playSwitchClick(soundEnabled, true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setHoveredTarget({
            id: 'cv-document',
            label: 'Olabode Olaniyi David — CV',
            hint: 'Click to pick up & read · Drag to reposition on desk',
          });
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          setHoveredTarget(null);
        }}
      >
        {/* Underlying second sheet of CV stack */}
        <mesh position={[0.004, 0.001, 0.003]} rotation={[0, 0.045, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.21, 0.0016, 0.297]} />
          <meshStandardMaterial color="#e8e3d9" roughness={0.88} />
        </mesh>
        {/* Top A4 sheet body */}
        <mesh position={[0, 0.0028, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.21, 0.0018, 0.297]} />
          <meshStandardMaterial color="#faf8f4" roughness={0.84} />
        </mesh>
        {/* Crisp high-resolution printed CV surface */}
        <mesh position={[0, 0.0039, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.208, 0.295]} />
          <meshStandardMaterial map={cvSheetTex} roughness={0.82} metalness={0.0} />
        </mesh>
        {/* Brushed brass paperclip accent at top-left corner */}
        <mesh position={[-0.082, 0.0046, -0.128]} rotation={[0, 0.12, 0]}>
          <boxGeometry args={[0.007, 0.0016, 0.024]} />
          <meshStandardMaterial color="#c99b5b" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}
