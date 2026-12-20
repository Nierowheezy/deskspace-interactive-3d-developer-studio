import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  CloudRain,
  Code2,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Film,
  Footprints,
  Glasses,
  GripHorizontal,
  Hand,
  Headphones,
  Keyboard,
  LampDesk,
  Layers,
  Maximize2,
  Minus,
  Monitor,
  Moon,
  Pause,
  Plus,
  Radio,
  RotateCcw,
  RotateCw,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Sunset,
  User,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  CameraMode,
  CharacterPose,
  CinematicStop,
  TimeOfDay,
  WeatherType,
  useStudioStore,
} from '../../store/useStudioStore';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';
import { getRoomDimensions } from '../scene/roomBounds';
import { NigeriaRadioWidget } from './NigeriaRadioWidget';

function formatUtcPlus1Clock(date: Date): { time: string; dateLabel: string } {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);

  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date);

  return { time, dateLabel };
}

export function StudioHUD() {
  const cameraMode = useStudioStore((s) => s.cameraMode);
  const cinematicStop = useStudioStore((s) => s.cinematicStop);
  const setCameraMode = useStudioStore((s) => s.setCameraMode);
  const setCinematicStop = useStudioStore((s) => s.setCinematicStop);
  const focusCamera = useStudioStore((s) => s.focusCamera);
  const setWalkPad = useStudioStore((s) => s.setWalkPad);

  const timeOfDay = useStudioStore((s) => s.timeOfDay);
  const setTimeOfDay = useStudioStore((s) => s.setTimeOfDay);
  const weather = useStudioStore((s) => s.weather);
  const setWeather = useStudioStore((s) => s.setWeather);

  const roomLightOn = useStudioStore((s) => s.roomLightOn);
  const toggleRoomLight = useStudioStore((s) => s.toggleRoomLight);
  const ambientIntensity = useStudioStore((s) => s.ambientIntensity);
  const setAmbientIntensity = useStudioStore((s) => s.setAmbientIntensity);

  const deskLampOn = useStudioStore((s) => s.deskLampOn);
  const toggleDeskLamp = useStudioStore((s) => s.toggleDeskLamp);
  const deskLampBrightness = useStudioStore((s) => s.deskLampBrightness);
  const setDeskLampBrightness = useStudioStore((s) => s.setDeskLampBrightness);
  const deskLampMode = useStudioStore((s) => s.deskLampMode);
  const setDeskLampMode = useStudioStore((s) => s.setDeskLampMode);

  const blindsOpen = useStudioStore((s) => s.blindsOpen);
  const setBlindsOpen = useStudioStore((s) => s.setBlindsOpen);

  const characterPose = useStudioStore((s) => s.characterPose);
  const setCharacterPose = useStudioStore((s) => s.setCharacterPose);
  const wearingHeadphones = useStudioStore((s) => s.wearingHeadphones);
  const toggleHeadphones = useStudioStore((s) => s.toggleHeadphones);
  const wearingGlasses = useStudioStore((s) => s.wearingGlasses);
  const toggleGlasses = useStudioStore((s) => s.toggleGlasses);
  const wearingMask = useStudioStore((s) => s.wearingMask);
  const toggleMask = useStudioStore((s) => s.toggleMask);
  const selectedPropId = useStudioStore((s) => s.selectedPropId);
  const rotateSelectedProp = useStudioStore((s) => s.rotateSelectedProp);
  const rotateChair = useStudioStore((s) => s.rotateChair);
  const resetEnvironment = useStudioStore((s) => s.resetEnvironment);

  const bootComplete = useStudioStore((s) => s.bootComplete);
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const openMainMonitorTab = useStudioStore((s) => s.openMainMonitorTab);
  const openDrawer = useStudioStore((s) => s.hudDrawer);
  const setOpenDrawer = useStudioStore((s) => s.setHudDrawer);
  const openBook = useStudioStore((s) => s.openBook);
  const hoveredTarget = useStudioStore((s) => s.hoveredTarget);
  const hudVisible = useStudioStore((s) => s.hudVisible);
  const toggleHud = useStudioStore((s) => s.toggleHud);
  const controlsCollapsed = useStudioStore((s) => s.controlsCollapsed);
  const setControlsCollapsed = useStudioStore((s) => s.setControlsCollapsed);
  const onboardingDismissed = useStudioStore((s) => s.onboardingDismissed);
  const dismissOnboarding = useStudioStore((s) => s.dismissOnboarding);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const toggleSound = useStudioStore((s) => s.toggleSound);
  const environmentSoundEnabled = useStudioStore((s) => s.environmentSoundEnabled);
  const toggleEnvironmentSound = useStudioStore((s) => s.toggleEnvironmentSound);
  const roomScale = useStudioStore((s) => s.roomScale);
  const setRoomScale = useStudioStore((s) => s.setRoomScale);

  // Radio state
  const radioStations = useStudioStore((s) => s.radioStations);
  const activeStationId = useStudioStore((s) => s.activeStationId);
  const radioPlaying = useStudioStore((s) => s.radioPlaying);
  const radioWidgetVisible = useStudioStore((s) => s.radioWidgetVisible);
  const radioWidgetExpanded = useStudioStore((s) => s.radioWidgetExpanded);
  const toggleRadioPlay = useStudioStore((s) => s.toggleRadioPlay);
  const setRadioWidgetVisible = useStudioStore((s) => s.setRadioWidgetVisible);
  const setRadioWidgetExpanded = useStudioStore((s) => s.setRadioWidgetExpanded);

  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });
  const [clockNow, setClockNow] = useState(() => new Date());

  // Draggable controls dock state
  const [dockOffset, setDockOffset] = useState({ x: 0, y: 0 });
  const [isDraggingDock, setIsDraggingDock] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const dragSessionRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  // Live 1-second UTC+1 clock ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Cursor hover tooltip tracking
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setPointerPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Draggable controls pointer listeners
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;
      const nextX = Math.max(
        session.minX,
        Math.min(session.maxX, session.origX + (e.clientX - session.startX)),
      );
      const nextY = Math.max(
        session.minY,
        Math.min(session.maxY, session.origY + (e.clientY - session.startY)),
      );
      setDockOffset({ x: nextX, y: nextY });
    };
    const onUp = () => {
      if (dragSessionRef.current) {
        dragSessionRef.current = null;
        setIsDraggingDock(false);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handleDockDragStart = (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = dockRef.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 12;

    const minX = rect ? dockOffset.x + (pad - rect.left) : -vw * 0.4;
    const maxX = rect ? dockOffset.x + (vw - pad - rect.right) : vw * 0.4;
    const minY = rect ? dockOffset.y + (pad - rect.top) : -vh * 0.75;
    const maxY = rect ? dockOffset.y + (vh - pad - rect.bottom) : 0;

    dragSessionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: dockOffset.x,
      origY: dockOffset.y,
      minX,
      maxX,
      minY,
      maxY,
    };
    setIsDraggingDock(true);
  };

  const activeStation = useMemo(
    () => radioStations.find((s) => s.id === activeStationId) ?? radioStations[0],
    [radioStations, activeStationId],
  );
  const roomDims = useMemo(() => getRoomDimensions(roomScale), [roomScale]);

  if (!bootComplete || activeWorkspace !== 'none') return null;

  const { time: lagosTime, dateLabel: lagosDate } = formatUtcPlus1Clock(clockNow);

  const cinematicStops: { id: CinematicStop; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'workstation', label: 'Workstation' },
    { id: 'keyboard', label: 'Keyboard' },
    { id: 'monitor', label: 'Monitor' },
    { id: 'character', label: 'Character' },
    { id: 'window', label: 'Window' },
  ];

  const poseOptions: { id: CharacterPose; label: string }[] = [
    { id: 'typing', label: 'Typing' },
    { id: 'mouse', label: 'Mouse' },
    { id: 'looking', label: 'Look' },
    { id: 'leaning', label: 'Recline' },
    { id: 'stretching', label: 'Stretch' },
    { id: 'drinking', label: 'Coffee' },
    { id: 'standing', label: 'Stand' },
    { id: 'sitting', label: 'Hands on Table' },
    { id: 'break', label: 'Break' },
  ];

  const isDockMoved = Math.abs(dockOffset.x) > 4 || Math.abs(dockOffset.y) > 4;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Top Row: Visible when HUD is shown; when hidden, show only a minimal restore pill */}
      {hudVisible ? (
        <div className="flex items-start justify-between gap-4">
          <div className="pointer-events-auto">
            <h1 className="font-display text-sm md:text-base font-semibold tracking-tight text-stone-100 drop-shadow">
              Niero&apos;s Space
            </h1>
            <p className="text-xs text-stone-300/90 drop-shadow">
              Interactive Portfolio
            </p>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2.5">
            {cameraMode === 'first-person' && (
              <div className="flex flex-wrap items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#12151b]/95 border border-white/15 text-xs text-stone-100 shadow-lg">
                <span>WASD / Arrows to walk · Drag scene or Q/E to look</span>
                <button
                  id="fp-lock-btn"
                  className="px-2.5 py-1 rounded bg-white/10 text-stone-100 hover:bg-white/20 transition-colors"
                >
                  Lock Mouse
                </button>
                <button
                  onClick={() => setCameraMode('orbit')}
                  className="px-2.5 py-1 rounded bg-stone-100 text-stone-950 font-medium hover:bg-white transition-colors"
                >
                  Exit (Esc)
                </button>
              </div>
            )}

            {/* Live UTC + 1 (WAT · Lagos) Clock */}
            <div
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#12151b]/95 border border-white/15 shadow-lg text-stone-100"
              title="West Africa Time (UTC + 1 · Lagos, Nigeria)"
            >
              <Clock className="w-3.5 h-3.5 text-[#d4a373] shrink-0" />
              <div className="flex items-baseline gap-2">
                <span className="font-mono-tabular text-xs md:text-sm font-medium tracking-tight text-stone-100">
                  {lagosTime}
                </span>
                <span className="hidden sm:inline font-mono-tabular text-[11px] text-stone-400">
                  UTC+1 · WAT · {lagosDate}
                </span>
                <span className="sm:hidden font-mono-tabular text-[11px] text-stone-400">
                  UTC+1
                </span>
              </div>
            </div>

            {/* Unified Hide All Controls Toggle */}
            <button
              onClick={toggleHud}
              title="Hide all controls & radio (H)"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12151b]/95 border border-white/15 text-xs font-medium text-stone-200 hover:text-white hover:bg-[#1a1f28] transition-colors shadow-lg"
            >
              <EyeOff className="w-3.5 h-3.5 text-[#d4a373]" />
              <span className="hidden sm:inline">Hide Controls</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button
            onClick={toggleHud}
            title="Show all studio controls (H)"
            className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12151b]/80 border border-white/15 text-xs font-medium text-stone-200 hover:text-white hover:bg-[#1a1f28] transition-colors shadow-lg"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Show Controls (H)</span>
          </button>
        </div>
      )}

      {/* Draggable & Collapsible Nigerian Live Radio Player */}
      {hudVisible && <NigeriaRadioWidget />}

      {/* Cursor-following Hover Label */}
      {hoveredTarget && (
        <div
          className="pointer-events-none fixed z-30 px-3 py-1.5 rounded-md bg-[#111419]/95 border border-white/15 shadow-lg max-w-xs"
          style={{
            left: Math.min(pointerPos.x + 16, window.innerWidth - 250),
            top: Math.max(pointerPos.y - 44, 16),
          }}
        >
          <div className="text-xs font-medium text-stone-100 whitespace-nowrap">
            {hoveredTarget.label}
          </div>
          <div className="text-[11px] text-stone-400 whitespace-nowrap">
            {hoveredTarget.hint}
          </div>
        </div>
      )}

      {/* Draggable & Collapsible Bottom Controls Area */}
      {hudVisible && (
        <div className="flex justify-center">
          <div
            ref={dockRef}
            style={{
              transform: `translate3d(${dockOffset.x}px, ${dockOffset.y}px, 0)`,
            }}
            className={`flex flex-col items-center gap-2.5 max-w-[95vw] ${
              isDraggingDock ? 'select-none' : 'transition-transform duration-75 ease-out'
            }`}
          >
            {!controlsCollapsed && (
              <>
                {/* Subtle Initial Onboarding Hint */}
                {!onboardingDismissed && (
                  <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#12151b]/95 border border-white/12 text-xs text-stone-300 shadow-md">
                    <span>
                      Drag to orbit · Click the CV on desk to read · Click speakers for Nigerian Radio · Drag controls by grip
                    </span>
                    <button
                      onClick={dismissOnboarding}
                      aria-label="Dismiss hint"
                      className="text-stone-400 hover:text-stone-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* On-Screen Walk Pad (active in first-person Walk mode) */}
                {cameraMode === 'first-person' && (
                  <div className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-[#12151b]/95 border border-white/15 shadow-xl text-stone-200 select-none">
                    <button
                      onPointerDown={() => setWalkPad({ turn: 1 })}
                      onPointerUp={() => setWalkPad({ turn: 0 })}
                      onPointerLeave={() => setWalkPad({ turn: 0 })}
                      title="Turn Left (Q)"
                      className="p-2 rounded-lg bg-[#1a1f28] hover:bg-white/15 active:bg-[#d4a373] active:text-stone-950 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onPointerDown={() => setWalkPad({ right: -1 })}
                      onPointerUp={() => setWalkPad({ right: 0 })}
                      onPointerLeave={() => setWalkPad({ right: 0 })}
                      title="Strafe Left (A)"
                      className="p-2 rounded-lg bg-[#1a1f28] hover:bg-white/15 active:bg-[#d4a373] active:text-stone-950 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex flex-col gap-1">
                      <button
                        onPointerDown={() => setWalkPad({ forward: 1 })}
                        onPointerUp={() => setWalkPad({ forward: 0 })}
                        onPointerLeave={() => setWalkPad({ forward: 0 })}
                        title="Walk Forward (W)"
                        className="px-3 py-1.5 rounded-lg bg-[#1a1f28] hover:bg-white/15 active:bg-[#d4a373] active:text-stone-950 transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onPointerDown={() => setWalkPad({ forward: -1 })}
                        onPointerUp={() => setWalkPad({ forward: 0 })}
                        onPointerLeave={() => setWalkPad({ forward: 0 })}
                        title="Walk Backward (S)"
                        className="px-3 py-1.5 rounded-lg bg-[#1a1f28] hover:bg-white/15 active:bg-[#d4a373] active:text-stone-950 transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onPointerDown={() => setWalkPad({ right: 1 })}
                      onPointerUp={() => setWalkPad({ right: 0 })}
                      onPointerLeave={() => setWalkPad({ right: 0 })}
                      title="Strafe Right (D)"
                      className="p-2 rounded-lg bg-[#1a1f28] hover:bg-white/15 active:bg-[#d4a373] active:text-stone-950 transition-colors"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onPointerDown={() => setWalkPad({ turn: -1 })}
                      onPointerUp={() => setWalkPad({ turn: 0 })}
                      onPointerLeave={() => setWalkPad({ turn: 0 })}
                      title="Turn Right (E)"
                      className="p-2 rounded-lg bg-[#1a1f28] hover:bg-white/15 active:bg-[#d4a373] active:text-stone-950 transition-colors"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Cinematic Waypoints Bar (when in cinematic tour mode) */}
                {cameraMode === 'cinematic' && (
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-lg bg-[#12151b]/95 border border-white/15 shadow-xl">
                    {cinematicStops.map((stop) => (
                      <button
                        key={stop.id}
                        onClick={() => setCinematicStop(stop.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          cinematicStop === stop.id
                            ? 'bg-stone-100 text-stone-950'
                            : 'text-stone-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {stop.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Expandable Context Drawer above Bottom Dock: Atmosphere */}
                {openDrawer === 'atmosphere' && (
                  <div className="pointer-events-auto w-full max-w-3xl rounded-xl bg-[#12151b]/95 border border-white/15 p-4 shadow-2xl text-stone-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-semibold text-stone-200">
                        Environment, Lighting &amp; Weather
                      </span>
                      <button
                        onClick={() => setOpenDrawer('none')}
                        className="text-stone-400 hover:text-white"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* Time of Day */}
                      <div className="space-y-2">
                        <span className="text-stone-400 block">Time of Day</span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              { id: 'morning', label: 'Morning', icon: Sun },
                              { id: 'afternoon', label: 'Afternoon', icon: Compass },
                              { id: 'sunset', label: 'Sunset', icon: Sunset },
                              { id: 'night', label: 'Night', icon: Moon },
                            ] as { id: TimeOfDay; label: string; icon: typeof Sun }[]
                          ).map((t) => {
                            const Icon = t.icon;
                            return (
                              <button
                                key={t.id}
                                onClick={() => setTimeOfDay(t.id)}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border transition-colors ${
                                  timeOfDay === t.id
                                    ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                                    : 'bg-[#181c24] text-stone-300 border-white/10 hover:border-white/25'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                                <span>{t.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Weather */}
                      <div className="space-y-2">
                        <span className="text-stone-400 block">Exterior Weather</span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'clear', label: 'Clear', icon: Sun },
                              { id: 'cloudy', label: 'Cloudy', icon: Cloud },
                              { id: 'rain', label: 'Rain', icon: CloudRain },
                            ] as { id: WeatherType; label: string; icon: typeof Sun }[]
                          ).map((w) => {
                            const Icon = w.icon;
                            return (
                              <button
                                key={w.id}
                                onClick={() => setWeather(w.id)}
                                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border transition-colors ${
                                  weather === w.id
                                    ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                                    : 'bg-[#181c24] text-stone-300 border-white/10 hover:border-white/25'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                                <span>{w.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-1">
                          <div className="flex justify-between text-stone-400 mb-1">
                            <span>Window Blinds</span>
                            <span className="font-mono-tabular">{Math.round(blindsOpen * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={blindsOpen}
                            onChange={(e) => setBlindsOpen(parseFloat(e.target.value))}
                            className="w-full accent-[#d4a373]"
                          />
                        </div>

                        <button
                          onClick={toggleEnvironmentSound}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border transition-colors ${
                            environmentSoundEnabled && soundEnabled
                              ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                              : environmentSoundEnabled
                                ? 'bg-[#181c24] text-[#d4a373] border-[#d4a373]/40'
                                : 'bg-[#181c24] text-stone-400 border-white/10 hover:border-white/25'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <Wind className="w-3.5 h-3.5" />
                            <span>Environment Sound</span>
                          </span>
                          <span className="text-[11px]">
                            {!environmentSoundEnabled
                              ? 'Off'
                              : soundEnabled
                                ? 'On'
                                : 'Muted'}
                          </span>
                        </button>
                      </div>

                      {/* Lighting Controls */}
                      <div className="space-y-2">
                        <span className="text-stone-400 block">Interior Lighting</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={toggleRoomLight}
                            className={`flex-1 px-2.5 py-1.5 rounded-md border transition-colors ${
                              roomLightOn
                                ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                                : 'bg-[#181c24] text-stone-300 border-white/10'
                            }`}
                          >
                            Room: {roomLightOn ? 'On' : 'Off'}
                          </button>
                          <button
                            onClick={toggleDeskLamp}
                            className={`flex-1 px-2.5 py-1.5 rounded-md border transition-colors ${
                              deskLampOn
                                ? 'bg-[#d4a373] text-stone-950 border-[#d4a373] font-medium'
                                : 'bg-[#181c24] text-stone-300 border-white/10'
                            }`}
                          >
                            Lamp: {deskLampOn ? 'On' : 'Off'}
                          </button>
                          <button
                            onClick={() => setDeskLampMode(deskLampMode === 'warm' ? 'cool' : 'warm')}
                            className="px-2.5 py-1.5 rounded-md border border-white/15 bg-[#181c24] text-stone-200 hover:border-white/30"
                          >
                            {deskLampMode === 'warm' ? 'Warm' : 'Cool'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div>
                            <div className="flex justify-between text-stone-400 mb-1">
                              <span>Lamp</span>
                              <span className="font-mono-tabular">
                                {Math.round(deskLampBrightness * 50)}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.2}
                              max={2.0}
                              step={0.1}
                              value={deskLampBrightness}
                              onChange={(e) => setDeskLampBrightness(parseFloat(e.target.value))}
                              className="w-full accent-[#d4a373]"
                            />
                          </div>
                          <div>
                            <div className="flex justify-between text-stone-400 mb-1">
                              <span>Ambient</span>
                              <span className="font-mono-tabular">
                                {Math.round(ambientIntensity * 100)}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.2}
                              max={1.2}
                              step={0.05}
                              value={ambientIntensity}
                              onChange={(e) => setAmbientIntensity(parseFloat(e.target.value))}
                              className="w-full accent-[#d4a373]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {openDrawer === 'studio' && (
                  <div className="pointer-events-auto w-full max-w-3xl rounded-xl bg-[#12151b]/95 border border-white/15 p-4 shadow-2xl text-stone-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-semibold text-stone-200">
                        Character Animations, Studio Size &amp; Room Controls
                      </span>
                      <button
                        onClick={() => setOpenDrawer('none')}
                        className="text-stone-400 hover:text-white"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {poseOptions.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setCharacterPose(p.id)}
                          className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                            characterPose === p.id
                              ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                              : 'bg-[#181c24] text-stone-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    {/* Studio Room Size Controls */}
                    <div className="pt-2 border-t border-white/10 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-stone-300 font-medium">
                          <Maximize2 className="w-3.5 h-3.5 text-[#d4a373]" />
                          <span>Studio Room Size</span>
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {roomScale >= 1.2 && (
                            <span className="px-2 py-0.5 rounded bg-[#d4a373]/15 text-[#d4a373] border border-[#d4a373]/30 text-[10px] font-medium">
                              Lounge Sofa Added
                            </span>
                          )}
                          <span className="font-mono-tabular text-stone-300">
                            {roomDims.width.toFixed(1)}m × {roomDims.depth.toFixed(1)}m × {roomDims.height.toFixed(1)}m ({Math.round(roomScale * 100)}%)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(
                            [
                              { label: 'Compact', value: 0.85 },
                              { label: 'Standard', value: 1.0 },
                              { label: 'Spacious', value: 1.35 },
                              { label: 'Grand Loft', value: 1.7 },
                            ] as const
                          ).map((preset) => {
                            const active = Math.abs(roomScale - preset.value) < 0.04;
                            return (
                              <button
                                key={preset.label}
                                onClick={() => setRoomScale(preset.value)}
                                className={`px-2.5 py-1 rounded-md border transition-colors ${
                                  active
                                    ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                                    : 'bg-[#181c24] text-stone-300 border-white/10 hover:border-white/25'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex-1 min-w-[170px] flex items-center gap-2">
                          <button
                            onClick={() => setRoomScale(roomScale - 0.1)}
                            disabled={roomScale <= 0.801}
                            title="Shrink room & physics boundaries"
                            aria-label="Shrink studio room"
                            className="p-1 rounded-md bg-[#181c24] border border-white/10 text-stone-300 hover:text-white hover:border-white/25 disabled:opacity-40"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="range"
                            aria-label="Studio room size scale"
                            min={0.8}
                            max={1.8}
                            step={0.05}
                            value={roomScale}
                            onChange={(e) => setRoomScale(parseFloat(e.target.value))}
                            className="w-full accent-[#d4a373]"
                          />
                          <button
                            onClick={() => setRoomScale(roomScale + 0.1)}
                            disabled={roomScale >= 1.799}
                            title="Expand room & physics boundaries"
                            aria-label="Expand studio room"
                            className="p-1 rounded-md bg-[#181c24] border border-white/10 text-stone-300 hover:text-white hover:border-white/25 disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={toggleHeadphones}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-colors ${
                            wearingHeadphones
                              ? 'bg-[#d4a373] text-stone-950 border-[#d4a373] font-medium'
                              : 'bg-[#181c24] text-stone-300 border-white/10'
                          }`}
                        >
                          <Headphones className="w-3.5 h-3.5" />
                          <span>{wearingHeadphones ? 'Headphones: On' : 'Headphones: Off'}</span>
                        </button>

                        <button
                          onClick={toggleGlasses}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-colors ${
                            wearingGlasses
                              ? 'bg-[#d4a373] text-stone-950 border-[#d4a373] font-medium'
                              : 'bg-[#181c24] text-stone-300 border-white/10'
                          }`}
                        >
                          <Glasses className="w-3.5 h-3.5" />
                          <span>{wearingGlasses ? 'Glasses: On' : 'Glasses: Off'}</span>
                        </button>

                        <button
                          onClick={toggleMask}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-colors ${
                            wearingMask
                              ? 'bg-[#d4a373] text-stone-950 border-[#d4a373] font-medium'
                              : 'bg-[#181c24] text-stone-300 border-white/10'
                          }`}
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>{wearingMask ? 'Mask: On' : 'Mask: Off'}</span>
                        </button>

                        <button
                          onClick={() => rotateChair(0.45)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-white/10 bg-[#181c24] text-stone-200 hover:border-white/25"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>Swivel Chair</span>
                        </button>

                        {selectedPropId && (
                          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#181c24] border border-[#d4a373]/40">
                            <span className="text-[#d4a373] capitalize">{selectedPropId}:</span>
                            <button
                              onClick={() => rotateSelectedProp(-0.3)}
                              className="p-1 hover:text-white"
                              title="Rotate Left"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => rotateSelectedProp(0.3)}
                              className="p-1 hover:text-white"
                              title="Rotate Right"
                            >
                              <RotateCw className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={resetEnvironment}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-stone-100 font-medium transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Room</span>
                      </button>
                    </div>
                  </div>
                )}

                {openDrawer === 'portfolio' && (
                  <div className="pointer-events-auto w-full max-w-2xl rounded-xl bg-[#12151b]/95 border border-white/15 p-4 shadow-2xl text-stone-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-semibold text-stone-200">
                        Discover Portfolio Through Niero&apos;s Space
                      </span>
                      <button
                        onClick={() => setOpenDrawer('none')}
                        className="text-stone-400 hover:text-white"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      <button
                        onClick={() => setActiveWorkspace('cv')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <FileText className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">Printed CV</div>
                          <div className="text-[11px] text-stone-400">Desk Document</div>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveWorkspace('about')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <User className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">About Me</div>
                          <div className="text-[11px] text-stone-400">Developer</div>
                        </div>
                      </button>

                      <button
                        onClick={() => openMainMonitorTab('projects')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <Layers className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">
                            All Projects ({PORTFOLIO_CONFIG.projects.length})
                          </div>
                          <div className="text-[11px] text-stone-400">Live Sites &amp; GitHub</div>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveWorkspace('code-editor')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <Code2 className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">VS Code Code Editor</div>
                          <div className="text-[11px] text-stone-400">Snippets, Markdown &amp; Fullscreen</div>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveWorkspace('secondary-monitor')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <SlidersHorizontal className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">Skills &amp; Agents</div>
                          <div className="text-[11px] text-stone-400">Vertical Display</div>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          focusCamera(
                            [roomDims.rightShelfX - 1.45, 1.55, -0.15],
                            [roomDims.rightShelfX, 1.45, -0.15],
                          );
                          openBook(PORTFOLIO_CONFIG.books[0].id);
                        }}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <BookOpen className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">Tech Library</div>
                          <div className="text-[11px] text-stone-400">Bookshelf</div>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveWorkspace('notebook')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <BookOpen className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">Engineering Notes</div>
                          <div className="text-[11px] text-stone-400">Notebook</div>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveWorkspace('phone')}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left"
                      >
                        <Smartphone className="w-4 h-4 text-[#d4a373] shrink-0" />
                        <div>
                          <div className="font-medium text-stone-100">Contact &amp; Links</div>
                          <div className="text-[11px] text-stone-400">Smartphone</div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Collapsible Control Bar (Collapsed vs Expanded) */}
            {controlsCollapsed ? (
              <div className="pointer-events-auto flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#12151b]/95 border border-white/15 shadow-2xl">
                <button
                  onPointerDown={handleDockDragStart}
                  onDoubleClick={() => setDockOffset({ x: 0, y: 0 })}
                  title="Drag to move controls · Double-click to recenter"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 cursor-grab active:cursor-grabbing"
                >
                  <GripHorizontal className="w-4 h-4" />
                </button>

                <span className="text-xs font-medium text-stone-200 px-1 whitespace-nowrap">
                  Controls
                </span>

                {activeStation && (
                  <button
                    onClick={toggleRadioPlay}
                    title={radioPlaying ? `Pause ${activeStation.name}` : `Play ${activeStation.name}`}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                      radioPlaying
                        ? 'bg-[#d4a373] text-stone-950'
                        : 'bg-[#181c24] text-stone-300 hover:text-white border border-white/10'
                    }`}
                  >
                    {radioPlaying ? (
                      <Pause className="w-3 h-3" />
                    ) : (
                      <Radio className="w-3 h-3" />
                    )}
                    <span className="max-w-[110px] truncate">{activeStation.name}</span>
                  </button>
                )}

                <button
                  onClick={() => setControlsCollapsed(false)}
                  title="Expand Controls"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-stone-100 transition-colors whitespace-nowrap"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Expand</span>
                </button>

                <button
                  onClick={toggleHud}
                  title="Hide All Controls (H)"
                  aria-label="Hide all controls"
                  className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#12151b]/95 border border-white/15 shadow-2xl">
                {/* Drag Handle + Reset Position */}
                <div className="flex items-center gap-0.5 pr-1.5 border-r border-white/10">
                  <button
                    onPointerDown={handleDockDragStart}
                    onDoubleClick={() => setDockOffset({ x: 0, y: 0 })}
                    aria-label="Drag controls bar"
                    title="Drag to move controls · Double-click to recenter"
                    className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 cursor-grab active:cursor-grabbing transition-colors"
                  >
                    <GripHorizontal className="w-4 h-4" />
                  </button>
                  {isDockMoved && (
                    <button
                      onClick={() => setDockOffset({ x: 0, y: 0 })}
                      title="Recenter controls"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Camera Modes */}
                <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                  {(
                    [
                      { id: 'orbit', label: 'Orbit', icon: Camera },
                      { id: 'first-person', label: 'Walk', icon: Footprints },
                      { id: 'cinematic', label: 'Tour', icon: Film },
                    ] as { id: CameraMode; label: string; icon: typeof Camera }[]
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = cameraMode === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setOpenDrawer('none');
                          setCameraMode(m.id);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-stone-100 text-stone-950'
                            : 'text-stone-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Direct Typing / Rest Hands Toggle */}
                <button
                  onClick={() =>
                    setCharacterPose(characterPose === 'typing' ? 'sitting' : 'typing')
                  }
                  title={
                    characterPose === 'typing'
                      ? 'Stop typing and rest hands on table'
                      : 'Start typing on mechanical keyboard'
                  }
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    characterPose === 'typing'
                      ? 'bg-white/12 text-stone-100 hover:bg-white/20'
                      : 'bg-[#181c24] text-[#d4a373] border border-[#d4a373]/40 hover:bg-[#d4a373]/15'
                  }`}
                >
                  {characterPose === 'typing' ? (
                    <>
                      <Hand className="w-3.5 h-3.5 text-[#d4a373]" />
                      <span>Stop Typing</span>
                    </>
                  ) : (
                    <>
                      <Keyboard className="w-3.5 h-3.5" />
                      <span>Type</span>
                    </>
                  )}
                </button>

                {/* Expandable Drawers */}
                <button
                  onClick={() => setOpenDrawer(openDrawer === 'portfolio' ? 'none' : 'portfolio')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    openDrawer === 'portfolio'
                      ? 'bg-[#d4a373] text-stone-950'
                      : 'text-stone-200 hover:bg-white/10'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Portfolio</span>
                  {openDrawer === 'portfolio' ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronUp className="w-3 h-3" />
                  )}
                </button>

                <button
                  onClick={() => setActiveWorkspace('code-editor')}
                  title="Open VS Code Editor & Snippets (supports Fullscreen)"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-stone-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Code2 className="w-3.5 h-3.5 text-[#d4a373]" />
                  <span className="hidden sm:inline">Editor</span>
                </button>

                <button
                  onClick={() => {
                    setOpenDrawer('none');
                    if (!radioWidgetVisible) {
                      setRadioWidgetVisible(true);
                      setRadioWidgetExpanded(true);
                    } else {
                      setRadioWidgetExpanded(!radioWidgetExpanded);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    (radioWidgetVisible && radioWidgetExpanded) || radioPlaying
                      ? 'bg-[#d4a373] text-stone-950'
                      : 'text-stone-200 hover:bg-white/10'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>{radioPlaying ? 'Radio Live' : 'Radio'}</span>
                  {radioWidgetVisible && radioWidgetExpanded ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronUp className="w-3 h-3" />
                  )}
                </button>

                <button
                  onClick={() => setOpenDrawer(openDrawer === 'atmosphere' ? 'none' : 'atmosphere')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    openDrawer === 'atmosphere'
                      ? 'bg-[#d4a373] text-stone-950'
                      : 'text-stone-200 hover:bg-white/10'
                  }`}
                >
                  <LampDesk className="w-3.5 h-3.5" />
                  <span>Atmosphere</span>
                  {openDrawer === 'atmosphere' ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronUp className="w-3 h-3" />
                  )}
                </button>

                <button
                  onClick={() => setOpenDrawer(openDrawer === 'studio' ? 'none' : 'studio')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    openDrawer === 'studio'
                      ? 'bg-[#d4a373] text-stone-950'
                      : 'text-stone-200 hover:bg-white/10'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>
                    {Math.abs(roomScale - 1) > 0.01
                      ? `Studio · ${Math.round(roomScale * 100)}%`
                      : 'Studio'}
                  </span>
                  {openDrawer === 'studio' ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronUp className="w-3 h-3" />
                  )}
                </button>

                {/* Sound, Env Sound, Collapse & Hide All UI */}
                <div className="flex items-center gap-1 pl-2 border-l border-white/10">
                  <button
                    onClick={toggleSound}
                    aria-label={soundEnabled ? 'Mute studio audio' : 'Enable studio audio'}
                    title={soundEnabled ? 'Master Audio: On' : 'Master Audio: Muted'}
                    className="p-2 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={toggleEnvironmentSound}
                    aria-label={
                      environmentSoundEnabled
                        ? 'Turn off environment sound'
                        : 'Turn on environment sound'
                    }
                    title={
                      environmentSoundEnabled
                        ? 'Environment Sound (City & Rain): On'
                        : 'Environment Sound (City & Rain): Off'
                    }
                    className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      environmentSoundEnabled && soundEnabled
                        ? 'text-[#d4a373] bg-[#d4a373]/10 hover:bg-[#d4a373]/20'
                        : 'text-stone-500 hover:text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    <Wind className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">
                      {environmentSoundEnabled ? 'Env On' : 'Env Off'}
                    </span>
                  </button>
                  <button
                    onClick={() => setControlsCollapsed(true)}
                    aria-label="Collapse controls"
                    title="Collapse Controls"
                    className="p-2 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={toggleHud}
                    aria-label="Hide all controls (H)"
                    title="Hide All Controls (H)"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Hide All</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
