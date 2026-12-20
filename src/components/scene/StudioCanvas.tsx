import React, { Component, ReactNode, Suspense, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { StudioLighting } from './StudioLighting';
import { StudioRoom } from './StudioRoom';
import { DeveloperWorkstation } from './DeveloperWorkstation';
import { ErgonomicChair } from './ErgonomicChair';
import { DeveloperCharacter } from './DeveloperCharacter';
import { CameraRig } from './CameraRig';
import { PhysicsProps } from './PhysicsProps';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return true;
  }
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export function StudioCanvas() {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);

  const bootComplete = useStudioStore((s) => s.bootComplete);
  const cameraMode = useStudioStore((s) => s.cameraMode);
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const characterPose = useStudioStore((s) => s.characterPose);
  const triggerKeyPress = useStudioStore((s) => s.triggerKeyPress);
  const toggleHud = useStudioStore((s) => s.toggleHud);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const environmentSoundEnabled = useStudioStore((s) => s.environmentSoundEnabled);
  const weather = useStudioStore((s) => s.weather);
  const timeOfDay = useStudioStore((s) => s.timeOfDay);
  const blindsOpen = useStudioStore((s) => s.blindsOpen);
  const stepAgentSimulation = useStudioStore((s) => s.stepAgentSimulation);

  const envAudioActive = soundEnabled && environmentSoundEnabled;

  // Unlock Web Audio cleanly on the user's first interaction
  useEffect(() => {
    const handleUnlock = () => {
      studioAudio.unlock(soundEnabled);
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, [soundEnabled]);

  // Sync procedural rain ambience with weather & environment sound setting
  useEffect(() => {
    studioAudio.setRainAmbience(weather === 'rain', envAudioActive);
  }, [weather, envAudioActive]);

  // Fade in subtle procedural ambient city soundscape after OS boot sequence completes
  useEffect(() => {
    const blindsFactor = 0.55 + blindsOpen * 0.45;
    const weatherFactor = weather === 'rain' ? 0.55 : weather === 'cloudy' ? 0.85 : 1.0;
    const timeFactor = timeOfDay === 'night' ? 0.48 : timeOfDay === 'sunset' ? 0.85 : 1.0;
    const intensity = blindsFactor * weatherFactor * timeFactor;
    studioAudio.setCityAmbience(bootComplete, envAudioActive, intensity);
  }, [bootComplete, envAudioActive, blindsOpen, weather, timeOfDay]);

  // Deterministic simulated AI agent activity stream ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      stepAgentSimulation();
    }, 4500);
    return () => window.clearInterval(id);
  }, [stepAgentSimulation]);

  // Autonomous developer typing bursts (depresses real 3D keycaps + mechanical keyboard audio)
  useEffect(() => {
    if (!bootComplete || characterPose !== 'typing' || activeWorkspace !== 'none') return;

    const codeSequence = [
      'C', 'O', 'N', 'S', 'T', 'SPACE', 'A', 'P', 'I', 'SPACE',
      '=', 'SPACE', 'A', 'W', 'A', 'I', 'T', 'SPACE', 'F', 'E',
      'T', 'C', 'H', 'ENTER', 'R', 'E', 'T', 'U', 'R', 'N',
      'SPACE', 'D', 'A', 'T', 'A', 'ENTER', 'L', 'E', 'T', 'SPACE',
      'P', 'O', 'R', 'T', 'SPACE', '=', 'SPACE', '3', '0', '0', '0',
    ];
    let stepIdx = 0;
    let burstRemaining = 6;
    let timerId = 0;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled) return;
      let delayMs: number;
      if (burstRemaining <= 0) {
        burstRemaining = 5 + Math.floor(Math.random() * 7);
        delayMs = 340 + Math.random() * 380;
      } else {
        burstRemaining -= 1;
        delayMs = 95 + Math.random() * 85;
      }

      timerId = window.setTimeout(() => {
        if (cancelled) return;
        const keyLabel = codeSequence[stepIdx % codeSequence.length];
        stepIdx += 1;
        triggerKeyPress(keyLabel, false);
        studioAudio.playKeyClick(soundEnabled, (keyLabel.charCodeAt(0) % 7) - 2, 0.72);
        scheduleNext();
      }, delayMs);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [bootComplete, characterPose, activeWorkspace, soundEnabled, triggerKeyPress]);

  // Global physical keyboard listener -> drives 3D keycaps, character typing, and H shortcut
  useEffect(() => {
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

      if (!bootComplete) return;

      if (e.key === 'h' || e.key === 'H') {
        if (activeWorkspace === 'none') {
          toggleHud();
          return;
        }
      }

      // In first-person mode, WASD/Arrows move the player rather than typing on the desk keyboard
      if (cameraMode === 'first-person') return;
      if (activeWorkspace !== 'none') return;

      let mapped = '';
      if (e.key === 'Enter') mapped = 'ENTER';
      else if (e.key === 'Backspace') mapped = 'BACK';
      else if (e.key === ' ') mapped = 'SPACE';
      else if (e.key === 'Escape') mapped = 'ESC';
      else if (e.key.length === 1) mapped = e.key.toUpperCase();

      if (mapped) {
        triggerKeyPress(mapped, true);
        studioAudio.playKeyClick(soundEnabled, mapped.charCodeAt(0) % 7);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bootComplete, activeWorkspace, cameraMode, soundEnabled, toggleHud, triggerKeyPress]);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#12151a] text-stone-200 p-8 text-center">
        <div className="max-w-md space-y-3">
          <h2 className="font-display text-xl font-semibold">WebGL Context Suspended</h2>
          <p className="text-sm text-stone-400">
            The 3D studio renderer paused due to browser resource limits. Reload to restore the workspace.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-xs font-medium bg-stone-100 text-stone-900 rounded-md hover:bg-white transition-colors"
          >
            Reload Studio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [1.95, 1.65, 2.35], fov: 44, near: 0.08, far: 120 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.enabled = !isSoftwareGl;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <color attach="background" args={['#14181f']} />
        <StudioLighting isSoftwareGl={isSoftwareGl} />

        <Suspense fallback={null}>
          <StudioRoom isSoftwareGl={isSoftwareGl} />
          <DeveloperWorkstation />
          <ErgonomicChair />
          <DeveloperCharacter />

          <SceneErrorBoundary>
            <PhysicsProps />
          </SceneErrorBoundary>
        </Suspense>

        <CameraRig isSoftwareGl={isSoftwareGl} />
      </Canvas>
    </div>
  );
}
