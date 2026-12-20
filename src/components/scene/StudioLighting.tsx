import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TimeOfDay, WeatherType, useStudioStore } from '../../store/useStudioStore';

interface LightingPreset {
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  fogColor: string;
  skyTop: string;
  skyHorizon: string;
}

const TIME_PRESETS: Record<TimeOfDay, LightingPreset> = {
  morning: {
    sunColor: '#ffe7c7',
    sunIntensity: 2.1,
    sunPos: [4.5, 4.2, -7.5],
    hemiSky: '#bfd9f2',
    hemiGround: '#594b3e',
    hemiIntensity: 0.72,
    fogColor: '#c9d9e8',
    skyTop: '#6b9ac4',
    skyHorizon: '#e8dcc8',
  },
  afternoon: {
    sunColor: '#fff5e4',
    sunIntensity: 2.35,
    sunPos: [-2.5, 5.8, -6.5],
    hemiSky: '#d4e4f4',
    hemiGround: '#615447',
    hemiIntensity: 0.78,
    fogColor: '#cdd9e4',
    skyTop: '#5484b5',
    skyHorizon: '#dce6ee',
  },
  sunset: {
    sunColor: '#ff9b5e',
    sunIntensity: 1.9,
    sunPos: [-6.5, 2.1, -6.2],
    hemiSky: '#c78a88',
    hemiGround: '#3d3028',
    hemiIntensity: 0.56,
    fogColor: '#8d6c6d',
    skyTop: '#313d63',
    skyHorizon: '#e58e62',
  },
  night: {
    sunColor: '#7b9acc',
    sunIntensity: 0.45,
    sunPos: [3.2, 5.2, -7.0],
    hemiSky: '#1e2b45',
    hemiGround: '#1a1815',
    hemiIntensity: 0.34,
    fogColor: '#101520',
    skyTop: '#070a12',
    skyHorizon: '#162033',
  },
};

function applyWeatherToPreset(preset: LightingPreset, weather: WeatherType) {
  const weatherSunScale = weather === 'clear' ? 1.0 : weather === 'cloudy' ? 0.52 : 0.36;
  const weatherHemiScale = weather === 'clear' ? 1.0 : weather === 'cloudy' ? 0.88 : 0.74;
  return {
    ...preset,
    sunIntensity: preset.sunIntensity * weatherSunScale,
    hemiIntensity: preset.hemiIntensity * weatherHemiScale,
  };
}

export function StudioLighting({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { gl, scene } = useThree();
  const timeOfDay = useStudioStore((s) => s.timeOfDay);
  const weather = useStudioStore((s) => s.weather);
  const roomLightOn = useStudioStore((s) => s.roomLightOn);
  const roomLightIntensity = useStudioStore((s) => s.roomLightIntensity);
  const ambientIntensity = useStudioStore((s) => s.ambientIntensity);
  const deskLampOn = useStudioStore((s) => s.deskLampOn);
  const deskLampBrightness = useStudioStore((s) => s.deskLampBrightness);
  const deskLampMode = useStudioStore((s) => s.deskLampMode);
  const blindsOpen = useStudioStore((s) => s.blindsOpen);
  const roomScale = useStudioStore((s) => s.roomScale);

  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const roomLight1Ref = useRef<THREE.PointLight>(null);
  const roomLight2Ref = useRef<THREE.PointLight>(null);
  const lampSpotRef = useRef<THREE.SpotLight>(null);
  const lampTargetRef = useRef<THREE.Object3D>(new THREE.Object3D());

  // Generate procedural PMREM studio environment once for realistic metallic & glass reflections
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      envTarget.dispose();
    };
  }, [gl, scene]);

  // Attach desk lamp target into scene
  useEffect(() => {
    const target = lampTargetRef.current;
    target.position.set(0.32, 0.75, 0.02);
    scene.add(target);
    return () => {
      scene.remove(target);
    };
  }, [scene]);

  // Sky dome shader material
  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#5484b5') },
      uHorizonColor: { value: new THREE.Color('#dce6ee') },
      uCloudFactor: { value: 0.0 },
      uTime: { value: 0 },
    }),
    [],
  );

  const targetTop = useMemo(() => new THREE.Color(), []);
  const targetHorizon = useMemo(() => new THREE.Color(), []);
  const targetSun = useMemo(() => new THREE.Color(), []);
  const targetHemiSky = useMemo(() => new THREE.Color(), []);
  const targetHemiGround = useMemo(() => new THREE.Color(), []);
  const targetFog = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const preset = applyWeatherToPreset(TIME_PRESETS[timeOfDay], weather);
    const blindTransmission = 0.25 + blindsOpen * 0.75;

    targetTop.set(preset.skyTop);
    targetHorizon.set(preset.skyHorizon);
    if (weather === 'cloudy') {
      targetTop.lerp(new THREE.Color('#6b7785'), 0.48);
      targetHorizon.lerp(new THREE.Color('#9ca7b3'), 0.45);
    } else if (weather === 'rain') {
      targetTop.lerp(new THREE.Color('#39434f'), 0.65);
      targetHorizon.lerp(new THREE.Color('#606c7a'), 0.6);
    }

    skyUniforms.uTopColor.value.lerp(targetTop, 1 - Math.exp(-3.5 * delta));
    skyUniforms.uHorizonColor.value.lerp(targetHorizon, 1 - Math.exp(-3.5 * delta));
    skyUniforms.uCloudFactor.value = THREE.MathUtils.damp(
      skyUniforms.uCloudFactor.value,
      weather === 'clear' ? 0.08 : weather === 'cloudy' ? 0.55 : 0.82,
      3.5,
      delta,
    );
    skyUniforms.uTime.value = clock.getElapsedTime();

    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      targetFog.copy(targetHorizon);
      scene.fog.color.lerp(targetFog, 1 - Math.exp(-3.5 * delta));
      const targetDensity = weather === 'rain' ? 0.022 : weather === 'cloudy' ? 0.015 : 0.01;
      scene.fog.density = THREE.MathUtils.damp(scene.fog.density, targetDensity, 3, delta);
    }

    if (sunRef.current) {
      targetSun.set(preset.sunColor);
      sunRef.current.color.lerp(targetSun, 1 - Math.exp(-4 * delta));
      sunRef.current.intensity = THREE.MathUtils.damp(
        sunRef.current.intensity,
        preset.sunIntensity * blindTransmission,
        4,
        delta,
      );
      sunRef.current.position.lerp(
        new THREE.Vector3(...preset.sunPos),
        1 - Math.exp(-3 * delta),
      );
    }

    if (hemiRef.current) {
      targetHemiSky.set(preset.hemiSky);
      targetHemiGround.set(preset.hemiGround);
      hemiRef.current.color.lerp(targetHemiSky, 1 - Math.exp(-4 * delta));
      hemiRef.current.groundColor.lerp(targetHemiGround, 1 - Math.exp(-4 * delta));
      hemiRef.current.intensity = THREE.MathUtils.damp(
        hemiRef.current.intensity,
        preset.hemiIntensity * (0.55 + ambientIntensity * 0.75),
        4,
        delta,
      );
    }

    const ceilingTarget = roomLightOn ? 2.4 * roomLightIntensity : 0;
    if (roomLight1Ref.current) {
      roomLight1Ref.current.intensity = THREE.MathUtils.damp(
        roomLight1Ref.current.intensity,
        ceilingTarget,
        6,
        delta,
      );
    }
    if (roomLight2Ref.current) {
      roomLight2Ref.current.intensity = THREE.MathUtils.damp(
        roomLight2Ref.current.intensity,
        ceilingTarget * 0.85,
        6,
        delta,
      );
    }

    if (lampSpotRef.current) {
      const targetLamp = deskLampOn ? deskLampBrightness * 4.5 : 0;
      lampSpotRef.current.intensity = THREE.MathUtils.damp(
        lampSpotRef.current.intensity,
        targetLamp,
        8,
        delta,
      );
      lampSpotRef.current.color.lerp(
        new THREE.Color(deskLampMode === 'warm' ? '#ffbe78' : '#e4f0ff'),
        1 - Math.exp(-8 * delta),
      );
      lampSpotRef.current.target = lampTargetRef.current;
    }

    scene.environmentIntensity = THREE.MathUtils.damp(
      scene.environmentIntensity,
      (timeOfDay === 'night' ? 0.34 : 0.62) * (0.5 + ambientIntensity * 0.65),
      4,
      delta,
    );
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#cdd9e4', 0.012]} />

      {/* Exterior Procedural Sky Dome */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[55, 32, 20]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            varying vec3 vWorldPos;
            uniform vec3 uTopColor;
            uniform vec3 uHorizonColor;
            uniform float uCloudFactor;
            uniform float uTime;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }
            float noise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                u.y
              );
            }

            void main() {
              vec3 dir = normalize(vWorldPos);
              float h = clamp(dir.y * 0.85 + 0.12, 0.0, 1.0);
              vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.65));

              // Soft drifting cloud layer
              vec2 cloudUv = dir.xz / (abs(dir.y) + 0.35) * 1.4 + vec2(uTime * 0.012, uTime * 0.005);
              float n = noise(cloudUv * 2.0) * 0.65 + noise(cloudUv * 4.5) * 0.35;
              float cloudMask = smoothstep(0.55 - uCloudFactor * 0.3, 0.88, n) * smoothstep(0.0, 0.35, dir.y);
              sky = mix(sky, mix(uHorizonColor, vec3(0.88), 0.35), cloudMask * (0.25 + uCloudFactor * 0.55));

              gl_FragColor = vec4(sky, 1.0);
            }
          `}
        />
      </mesh>

      {/* Cool/Warm Sky-Ground Fill */}
      <hemisphereLight ref={hemiRef} args={['#d4e4f4', '#615447', 0.78]} position={[0, 10, 0]} />

      {/* Key Sunlight / Moonlight through Window */}
      <directionalLight
        ref={sunRef}
        position={[-2.5, 5.8, -6.5]}
        intensity={2.2}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={isSoftwareGl ? 512 : 2048}
        shadow-mapSize-height={isSoftwareGl ? 512 : 2048}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-camera-left={-4.5 * roomScale}
        shadow-camera-right={4.5 * roomScale}
        shadow-camera-top={4.5 * roomScale}
        shadow-camera-bottom={-4.5 * roomScale}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Recessed Architectural Ceiling Lights */}
      <pointLight
        ref={roomLight1Ref}
        position={[-0.9 * roomScale, 2.95 + (roomScale - 1) * 0.75, 0.45 * roomScale]}
        color="#ffe8cc"
        intensity={2.4}
        distance={8 * roomScale}
        decay={1.65}
      />
      <pointLight
        ref={roomLight2Ref}
        position={[1.2 * roomScale, 2.95 + (roomScale - 1) * 0.75, -0.25]}
        color="#ffe8cc"
        intensity={2.0}
        distance={8 * roomScale}
        decay={1.65}
      />

      {/* Articulated Desk Lamp Actual 3D Light */}
      <spotLight
        ref={lampSpotRef}
        position={[0.52, 1.21, -0.04]}
        color={deskLampMode === 'warm' ? '#ffbe78' : '#e4f0ff'}
        intensity={deskLampOn ? deskLampBrightness * 4.5 : 0}
        angle={0.72}
        penumbra={0.68}
        distance={3.2}
        decay={1.8}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-bias={-0.0004}
      />
    </>
  );
}
