import { create } from 'zustand';
import { AgentTaskKind, PORTFOLIO_CONFIG } from '../config/portfolioConfig';
import {
  CURATED_NIGERIA_STATIONS,
  fetchAllNigeriaRadioStations,
  RadioStation,
} from '../audio/nigeriaRadio';

export type CameraMode = 'orbit' | 'first-person' | 'cinematic';
export type CinematicStop =
  | 'overview'
  | 'workstation'
  | 'keyboard'
  | 'monitor'
  | 'character'
  | 'window';

export type CharacterPose =
  | 'typing'
  | 'mouse'
  | 'looking'
  | 'leaning'
  | 'standing'
  | 'sitting'
  | 'stretching'
  | 'drinking'
  | 'break';

export type TimeOfDay = 'morning' | 'afternoon' | 'sunset' | 'night';
export type WeatherType = 'clear' | 'cloudy' | 'rain';
export type DeskLampMode = 'warm' | 'cool';

export type ActiveWorkspace =
  | 'none'
  | 'main-monitor'
  | 'secondary-monitor'
  | 'code-editor'
  | 'phone'
  | 'notebook'
  | 'book'
  | 'about'
  | 'cv';

export type HudDrawer = 'none' | 'atmosphere' | 'studio' | 'portfolio' | 'radio';
export type MainMonitorTab = 'ide' | 'projects' | 'skills' | 'contact';
export type RadioPlaybackStatus = 'idle' | 'connecting' | 'playing' | 'error';

export type DraggableObjectId = 'mouse' | 'mug' | 'ssd' | 'notebook' | 'phone' | 'cv';

export interface ObjectTransform {
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export interface AgentActivityEvent {
  id: string;
  timestamp: string;
  agentName: string;
  task: AgentTaskKind;
  detail: string;
  fileTarget: string;
  simulated: true;
}

export interface StudioNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
}

export const DEFAULT_OBJECT_POSITIONS: Record<DraggableObjectId, ObjectTransform> = {
  mouse: { x: 0.28, y: 0.754, z: 0.16, rotY: 0 },
  mug: { x: 0.56, y: 0.75, z: 0.14, rotY: -0.45 },
  ssd: { x: -0.54, y: 0.75, z: -0.08, rotY: 0.15 },
  notebook: { x: -0.56, y: 0.75, z: 0.17, rotY: 0.12 },
  phone: { x: 0.44, y: 0.75, z: -0.06, rotY: -0.28 },
  cv: { x: 0.78, y: 0.751, z: 0.16, rotY: -0.14 },
};

export interface HoverTarget {
  id: string;
  label: string;
  hint: string;
}

export interface CameraFocusTarget {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface StudioState {
  // Camera
  cameraMode: CameraMode;
  cinematicStop: CinematicStop;
  cameraFocus: CameraFocusTarget | null;
  walkPad: { forward: number; right: number; turn: number };

  // Character
  characterPose: CharacterPose;
  wearingHeadphones: boolean;
  wearingGlasses: boolean;
  wearingMask: boolean;
  chairRotationY: number;
  chairRecline: number;
  customCharacterUrl: string | null;

  // Environment
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  roomLightOn: boolean;
  roomLightIntensity: number;
  ambientIntensity: number;
  deskLampOn: boolean;
  deskLampBrightness: number;
  deskLampMode: DeskLampMode;
  blindsOpen: number; // 0..1
  roomScale: number; // 0.9..1.8 (1.0 = Standard, 1.3 = Spacious, 1.6 = Loft)

  // Interactive Desk & Room Objects
  drawerLeftOpen: boolean;
  drawerRightOpen: boolean;
  objectPositions: Record<DraggableObjectId, ObjectTransform>;
  selectedPropId: DraggableObjectId | null;
  isDraggingProp: boolean;

  // Keyboard & Terminal
  pressedKeys: Record<string, number>; // key label -> timestamp
  lastTypedKey: string;
  terminalLines: string[];

  // Overlays & Portfolio
  bootComplete: boolean;
  activeWorkspace: ActiveWorkspace;
  mainMonitorTab: MainMonitorTab;
  hudDrawer: HudDrawer;
  selectedBookId: string | null;
  hoveredTarget: HoverTarget | null;
  hudVisible: boolean;
  controlsCollapsed: boolean;
  onboardingDismissed: boolean;
  soundEnabled: boolean;
  environmentSoundEnabled: boolean;

  // Nigerian Radio Player
  radioWidgetVisible: boolean;
  radioWidgetExpanded: boolean;
  radioStations: RadioStation[];
  activeStationId: string;
  radioPlaying: boolean;
  radioStatus: RadioPlaybackStatus;
  radioVolume: number;
  radioLoadingDirectory: boolean;
  radioDirectoryLoaded: boolean;

  // Simulated Agent Activity
  agentModeActive: boolean;
  agentScriptIndex: number;
  agentEvents: AgentActivityEvent[];
  notifications: StudioNotification[];

  // Actions
  setCameraMode: (mode: CameraMode) => void;
  setCinematicStop: (stop: CinematicStop) => void;
  focusCamera: (position: [number, number, number], target: [number, number, number]) => void;
  clearCameraFocus: () => void;
  setWalkPad: (pad: Partial<{ forward: number; right: number; turn: number }>) => void;

  setCharacterPose: (pose: CharacterPose) => void;
  toggleHeadphones: () => void;
  toggleGlasses: () => void;
  toggleMask: () => void;
  rotateChair: (deltaRad: number) => void;
  cycleChairState: () => void;
  setCustomCharacterUrl: (url: string | null) => void;

  setTimeOfDay: (time: TimeOfDay) => void;
  setWeather: (weather: WeatherType) => void;
  toggleRoomLight: () => void;
  setRoomLightIntensity: (val: number) => void;
  setAmbientIntensity: (val: number) => void;
  toggleDeskLamp: () => void;
  setDeskLampBrightness: (val: number) => void;
  setDeskLampMode: (mode: DeskLampMode) => void;
  setBlindsOpen: (val: number) => void;
  toggleBlinds: () => void;
  setRoomScale: (val: number) => void;

  toggleDrawer: (side: 'left' | 'right') => void;
  setObjectPosition: (id: DraggableObjectId, transform: Partial<ObjectTransform>) => void;
  rotateSelectedProp: (deltaRad: number) => void;
  setSelectedPropId: (id: DraggableObjectId | null) => void;
  setIsDraggingProp: (dragging: boolean) => void;
  resetEnvironment: () => void;

  triggerKeyPress: (keyLabel: string, appendToTerminal?: boolean) => void;
  appendTerminalCommand: (command: string) => void;
  clearTerminal: () => void;

  dismissBootOverlay: (startTour?: boolean) => void;
  setActiveWorkspace: (ws: ActiveWorkspace) => void;
  setMainMonitorTab: (tab: MainMonitorTab) => void;
  openMainMonitorTab: (tab: MainMonitorTab) => void;
  setHudDrawer: (drawer: HudDrawer) => void;
  openBook: (bookId: string) => void;
  setHoveredTarget: (target: HoverTarget | null) => void;
  setHudVisible: (visible: boolean) => void;
  toggleHud: () => void;
  setControlsCollapsed: (collapsed: boolean) => void;
  dismissOnboarding: () => void;
  toggleSound: () => void;
  toggleEnvironmentSound: () => void;

  setRadioWidgetVisible: (visible: boolean) => void;
  setRadioWidgetExpanded: (expanded: boolean) => void;
  selectRadioStation: (id: string, autoPlay?: boolean) => void;
  toggleRadioPlay: () => void;
  setRadioPlaying: (playing: boolean) => void;
  setRadioStatus: (status: RadioPlaybackStatus) => void;
  setRadioVolume: (vol: number) => void;
  stepRadioStation: (direction: 1 | -1) => void;
  loadAllNigeriaStations: () => Promise<void>;

  setAgentModeActive: (active: boolean) => void;
  stepAgentSimulation: () => void;
  triggerCoffeeDrink: () => void;
  pushNotification: (title: string, detail: string) => void;
}

const INITIAL_TERMINAL_LINES = [
  "Niero's Space Shell v1.0 — Interactive Portfolio Terminal",
  'Type "help" or click 3D keys on the mechanical keyboard.',
  'niero@space:~$ whoami',
  `${PORTFOLIO_CONFIG.profile.displayName} — ${PORTFOLIO_CONFIG.profile.role}`,
];

function formatClockTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

const INITIAL_AGENT_EVENTS: AgentActivityEvent[] = PORTFOLIO_CONFIG.agentDemoScript
  .slice(0, 3)
  .map((step, i) => ({
    id: `init-${i}`,
    timestamp: `09:4${i}:12`,
    agentName: step.agentName,
    task: step.task,
    detail: step.detail,
    fileTarget: step.fileTarget,
    simulated: true,
  }));

function executeShellCommand(raw: string): string[] {
  const cmd = raw.trim();
  const lower = cmd.toLowerCase();
  if (!cmd) return [];

  if (lower === 'help') {
    return [
      'Available commands:',
      '  whoami       Show studio owner summary',
      '  projects     List portfolio builds',
      '  skills       Display core technical stack',
      '  experience   Show editable experience entries',
      '  contact      Show studio contact channels',
      '  agents       Toggle AI agent activity stream',
      '  clear        Clear terminal buffer',
    ];
  }
  if (lower === 'whoami') {
    return [
      `${PORTFOLIO_CONFIG.profile.displayName}`,
      `${PORTFOLIO_CONFIG.profile.role}`,
      `${PORTFOLIO_CONFIG.profile.bio}`,
    ];
  }
  if (lower === 'projects') {
    return PORTFOLIO_CONFIG.projects.map(
      (p, idx) => `  [${idx + 1}] ${p.title} (${p.category}) — ${p.stack.slice(0, 4).join(', ')}`,
    );
  }
  if (lower === 'skills') {
    return PORTFOLIO_CONFIG.skills.map(
      (g) => `  ${g.domain}: ${g.items.map((i) => i.name).join(' · ')}`,
    );
  }
  if (lower === 'experience') {
    return PORTFOLIO_CONFIG.experience.map(
      (e) => `  • ${e.role} (${e.context}) — ${e.focus}`,
    );
  }
  if (lower === 'contact') {
    return [
      `  Email:  ${PORTFOLIO_CONFIG.contact.email}`,
      `  GitHub: ${PORTFOLIO_CONFIG.contact.githubLabel}`,
      `  Note:   ${PORTFOLIO_CONFIG.contact.note}`,
    ];
  }
  if (lower === 'ls') {
    return ['about.ts   projects.json   skills.ts   architecture.md   portfolioConfig.ts'];
  }
  return [`Command executed: "${cmd}" (type "help" for built-in portfolio commands)`];
}

export const useStudioStore = create<StudioState>((set, get) => ({
  cameraMode: 'orbit',
  cinematicStop: 'overview',
  cameraFocus: null,
  walkPad: { forward: 0, right: 0, turn: 0 },

  characterPose: 'typing',
  wearingHeadphones: false,
  wearingGlasses: true,
  wearingMask: true,
  chairRotationY: Math.PI, // Facing desk (-Z)
  chairRecline: 0.08,
  customCharacterUrl: null,

  timeOfDay: 'afternoon',
  weather: 'clear',
  roomLightOn: true,
  roomLightIntensity: 1.0,
  ambientIntensity: 0.65,
  deskLampOn: true,
  deskLampBrightness: 1.2,
  deskLampMode: 'warm',
  blindsOpen: 0.85,
  roomScale: 1.0,

  drawerLeftOpen: false,
  drawerRightOpen: false,
  objectPositions: structuredClone(DEFAULT_OBJECT_POSITIONS),
  selectedPropId: null,
  isDraggingProp: false,

  pressedKeys: {},
  lastTypedKey: '',
  terminalLines: INITIAL_TERMINAL_LINES,

  bootComplete: false,
  activeWorkspace: 'none',
  mainMonitorTab: 'projects',
  hudDrawer: 'none',
  selectedBookId: null,
  hoveredTarget: null,
  hudVisible: true,
  controlsCollapsed: false,
  onboardingDismissed: false,
  soundEnabled: true,
  environmentSoundEnabled: true,

  radioWidgetVisible: true,
  radioWidgetExpanded: typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  radioStations: CURATED_NIGERIA_STATIONS,
  activeStationId: CURATED_NIGERIA_STATIONS[0].id,
  radioPlaying: false,
  radioStatus: 'idle',
  radioVolume: 0.75,
  radioLoadingDirectory: false,
  radioDirectoryLoaded: false,

  agentModeActive: true,
  agentScriptIndex: 3,
  agentEvents: INITIAL_AGENT_EVENTS,
  notifications: [
    {
      id: 'notif-1',
      title: "Niero's Space Ready",
      detail: 'Click objects on the desk, tune in to Nigerian radio, or switch camera modes.',
      time: 'Now',
    },
  ],

  setCameraMode: (mode) =>
    set({
      cameraMode: mode,
      cameraFocus: null,
      walkPad: { forward: 0, right: 0, turn: 0 },
    }),

  setCinematicStop: (stop) =>
    set({
      cameraMode: 'cinematic',
      cinematicStop: stop,
      cameraFocus: null,
      walkPad: { forward: 0, right: 0, turn: 0 },
    }),

  focusCamera: (position, target) =>
    set({
      cameraMode: 'orbit',
      cameraFocus: { position, target, nonce: Date.now() + Math.random() },
      walkPad: { forward: 0, right: 0, turn: 0 },
    }),

  clearCameraFocus: () => set({ cameraFocus: null }),

  setWalkPad: (pad) =>
    set((state) => ({
      walkPad: { ...state.walkPad, ...pad },
    })),

  setCharacterPose: (pose) => set({ characterPose: pose }),

  toggleHeadphones: () =>
    set((state) => {
      const next = !state.wearingHeadphones;
      return {
        wearingHeadphones: next,
        characterPose: next ? 'typing' : 'looking',
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: next ? 'Focus Mode Enabled' : 'Focus Mode Paused',
            detail: next ? 'Headphones on · Ambient focus active' : 'Headphones returned to stand',
            time: formatClockTime(),
          },
          ...state.notifications.slice(0, 6),
        ],
      };
    }),

  toggleGlasses: () =>
    set((state) => ({ wearingGlasses: !state.wearingGlasses })),

  toggleMask: () =>
    set((state) => ({ wearingMask: !state.wearingMask })),

  rotateChair: (deltaRad) =>
    set((state) => ({
      chairRotationY: state.chairRotationY + deltaRad,
    })),

  cycleChairState: () =>
    set((state) => {
      if (state.characterPose === 'standing' || state.characterPose === 'break') {
        return { characterPose: 'sitting', chairRecline: 0.08 };
      }
      if (state.chairRecline < 0.15) {
        return { characterPose: 'leaning', chairRecline: 0.24 };
      }
      return { characterPose: 'standing', chairRecline: 0.05 };
    }),

  setCustomCharacterUrl: (url) => set({ customCharacterUrl: url }),

  setTimeOfDay: (timeOfDay) =>
    set((state) => ({
      timeOfDay,
      deskLampOn: timeOfDay === 'night' || timeOfDay === 'sunset' ? true : state.deskLampOn,
    })),

  setWeather: (weather) => set({ weather }),

  toggleRoomLight: () => set((state) => ({ roomLightOn: !state.roomLightOn })),
  setRoomLightIntensity: (roomLightIntensity) => set({ roomLightIntensity }),
  setAmbientIntensity: (ambientIntensity) => set({ ambientIntensity }),

  toggleDeskLamp: () => set((state) => ({ deskLampOn: !state.deskLampOn })),
  setDeskLampBrightness: (deskLampBrightness) => set({ deskLampBrightness }),
  setDeskLampMode: (deskLampMode) => set({ deskLampMode }),

  setBlindsOpen: (blindsOpen) => set({ blindsOpen: Math.max(0, Math.min(1, blindsOpen)) }),
  toggleBlinds: () => set((state) => ({ blindsOpen: state.blindsOpen > 0.4 ? 0.08 : 0.92 })),
  setRoomScale: (roomScale) => set({ roomScale: Math.max(0.8, Math.min(1.8, Math.round(roomScale * 100) / 100)) }),

  toggleDrawer: (side) =>
    set((state) =>
      side === 'left'
        ? { drawerLeftOpen: !state.drawerLeftOpen }
        : { drawerRightOpen: !state.drawerRightOpen },
    ),

  setObjectPosition: (id, transform) =>
    set((state) => ({
      objectPositions: {
        ...state.objectPositions,
        [id]: {
          ...state.objectPositions[id],
          ...transform,
        },
      },
    })),

  rotateSelectedProp: (deltaRad) =>
    set((state) => {
      const id = state.selectedPropId;
      if (!id) return state;
      return {
        objectPositions: {
          ...state.objectPositions,
          [id]: {
            ...state.objectPositions[id],
            rotY: state.objectPositions[id].rotY + deltaRad,
          },
        },
      };
    }),

  setSelectedPropId: (selectedPropId) => set({ selectedPropId }),
  setIsDraggingProp: (isDraggingProp) => set({ isDraggingProp }),

  resetEnvironment: () =>
    set({
      objectPositions: structuredClone(DEFAULT_OBJECT_POSITIONS),
      selectedPropId: null,
      drawerLeftOpen: false,
      drawerRightOpen: false,
      blindsOpen: 0.85,
      roomScale: 1.0,
      timeOfDay: 'afternoon',
      weather: 'clear',
      roomLightOn: true,
      roomLightIntensity: 1.0,
      ambientIntensity: 0.65,
      deskLampOn: true,
      deskLampBrightness: 1.2,
      deskLampMode: 'warm',
      characterPose: 'typing',
      wearingHeadphones: false,
      wearingGlasses: true,
      wearingMask: true,
      chairRotationY: Math.PI,
      chairRecline: 0.08,
      cameraMode: 'orbit',
      cameraFocus: {
        position: [1.95, 1.65, 2.35],
        target: [0, 0.95, -0.35],
        nonce: Date.now(),
      },
    }),

  triggerKeyPress: (keyLabel, appendToTerminal = true) =>
    set((state) => {
      const now = performance.now();
      const nextPressed = { ...state.pressedKeys, [keyLabel]: now };
      let nextLines = state.terminalLines;
      if (appendToTerminal) {
        const last = nextLines[nextLines.length - 1] ?? 'niero@space:~$ ';
        const promptPrefix = 'niero@space:~$ ';
        if (keyLabel === 'ENTER') {
          const typed = last.startsWith(promptPrefix) ? last.slice(promptPrefix.length) : '';
          if (typed.trim().toLowerCase() === 'clear') {
            nextLines = [promptPrefix];
          } else if (typed.trim().toLowerCase() === 'agents') {
            nextLines = [
              ...nextLines,
              `  Agent Activity Stream: ${!state.agentModeActive ? 'ACTIVE' : 'PAUSED'} (Simulated)`,
              promptPrefix,
            ];
          } else {
            const output = executeShellCommand(typed);
            nextLines = [...nextLines.slice(-14), ...output, promptPrefix];
          }
        } else if (keyLabel === 'BACK') {
          if (last.startsWith(promptPrefix) && last.length > promptPrefix.length) {
            nextLines = [...nextLines.slice(0, -1), last.slice(0, -1)];
          }
        } else if (keyLabel === 'SPACE') {
          const base = last.startsWith(promptPrefix) ? last : promptPrefix;
          nextLines = [...nextLines.slice(0, -1), `${base} `];
        } else if (keyLabel.length === 1) {
          const base = last.startsWith(promptPrefix) ? last : promptPrefix;
          nextLines = [...nextLines.slice(0, -1), `${base}${keyLabel.toLowerCase()}`];
        }
      }
      return {
        pressedKeys: nextPressed,
        lastTypedKey: keyLabel,
        terminalLines: nextLines,
        characterPose:
          state.characterPose === 'standing' || state.characterPose === 'break'
            ? state.characterPose
            : 'typing',
      };
    }),

  appendTerminalCommand: (command) =>
    set((state) => {
      const trimmed = command.trim();
      if (trimmed.toLowerCase() === 'clear') {
        return { terminalLines: ['niero@space:~$ '] };
      }
      if (trimmed.toLowerCase() === 'agents') {
        const nextActive = !state.agentModeActive;
        return {
          agentModeActive: nextActive,
          terminalLines: [
            ...state.terminalLines.slice(-14),
            `niero@space:~$ ${trimmed}`,
            `  Agent Activity Stream ${nextActive ? 'resumed' : 'paused'} (Simulated telemetry).`,
            'niero@space:~$ ',
          ],
        };
      }
      const out = executeShellCommand(trimmed);
      return {
        terminalLines: [
          ...state.terminalLines.slice(-14),
          `niero@space:~$ ${trimmed}`,
          ...out,
          'niero@space:~$ ',
        ],
      };
    }),

  clearTerminal: () => set({ terminalLines: ['niero@space:~$ '] }),

  dismissBootOverlay: (startTour = false) =>
    set({
      bootComplete: true,
      cameraMode: startTour ? 'cinematic' : 'orbit',
      cinematicStop: 'overview',
      hudDrawer: 'none',
    }),
  setActiveWorkspace: (activeWorkspace) => set({ activeWorkspace }),
  setMainMonitorTab: (mainMonitorTab) => set({ mainMonitorTab }),
  openMainMonitorTab: (mainMonitorTab) =>
    set({ mainMonitorTab, activeWorkspace: 'main-monitor', hudDrawer: 'none' }),
  setHudDrawer: (hudDrawer) => set({ hudDrawer }),

  openBook: (bookId) => set({ selectedBookId: bookId, activeWorkspace: 'book' }),

  setHoveredTarget: (hoveredTarget) => set({ hoveredTarget }),

  setHudVisible: (hudVisible) =>
    set((state) => ({
      hudVisible,
      hudDrawer: hudVisible ? state.hudDrawer : 'none',
    })),
  toggleHud: () =>
    set((state) => ({
      hudVisible: !state.hudVisible,
      hudDrawer: !state.hudVisible ? state.hudDrawer : 'none',
    })),
  setControlsCollapsed: (controlsCollapsed) =>
    set((state) => ({
      controlsCollapsed,
      hudDrawer: controlsCollapsed ? 'none' : state.hudDrawer,
      radioWidgetExpanded: controlsCollapsed ? false : state.radioWidgetExpanded,
    })),
  dismissOnboarding: () => set({ onboardingDismissed: true }),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  toggleEnvironmentSound: () =>
    set((state) => ({ environmentSoundEnabled: !state.environmentSoundEnabled })),

  setRadioWidgetVisible: (radioWidgetVisible) => set({ radioWidgetVisible }),
  setRadioWidgetExpanded: (radioWidgetExpanded) =>
    set((state) => ({
      radioWidgetExpanded,
      radioWidgetVisible: radioWidgetExpanded ? true : state.radioWidgetVisible,
    })),

  selectRadioStation: (id, autoPlay = true) =>
    set((state) => ({
      activeStationId: id,
      radioPlaying: autoPlay ? true : state.radioPlaying,
      radioStatus: autoPlay ? 'connecting' : 'idle',
    })),

  toggleRadioPlay: () =>
    set((state) => {
      const next = !state.radioPlaying;
      return {
        radioPlaying: next,
        radioStatus: next ? 'connecting' : 'idle',
      };
    }),

  setRadioPlaying: (radioPlaying) =>
    set({ radioPlaying, radioStatus: radioPlaying ? 'connecting' : 'idle' }),

  setRadioStatus: (radioStatus) => set({ radioStatus }),

  setRadioVolume: (val) =>
    set({ radioVolume: Math.max(0, Math.min(1, val)) }),

  stepRadioStation: (direction) =>
    set((state) => {
      const list = state.radioStations;
      if (list.length === 0) return state;
      const idx = list.findIndex((s) => s.id === state.activeStationId);
      const nextIdx =
        idx === -1 ? 0 : (idx + direction + list.length) % list.length;
      return {
        activeStationId: list[nextIdx].id,
        radioPlaying: true,
        radioStatus: 'connecting',
      };
    }),

  loadAllNigeriaStations: async () => {
    const { radioLoadingDirectory } = get();
    if (radioLoadingDirectory) return;
    set({ radioLoadingDirectory: true });
    try {
      const stations = await fetchAllNigeriaRadioStations();
      set({
        radioStations: stations,
        radioLoadingDirectory: false,
        radioDirectoryLoaded: true,
      });
    } catch {
      set({ radioLoadingDirectory: false });
    }
  },

  setAgentModeActive: (agentModeActive) => set({ agentModeActive }),

  stepAgentSimulation: () =>
    set((state) => {
      if (!state.agentModeActive) return state;
      const script = PORTFOLIO_CONFIG.agentDemoScript;
      const step = script[state.agentScriptIndex % script.length];
      const nextEvent: AgentActivityEvent = {
        id: `evt-${Date.now()}-${state.agentScriptIndex}`,
        timestamp: formatClockTime(),
        agentName: step.agentName,
        task: step.task,
        detail: step.detail,
        fileTarget: step.fileTarget,
        simulated: true,
      };
      return {
        agentScriptIndex: (state.agentScriptIndex + 1) % script.length,
        agentEvents: [nextEvent, ...state.agentEvents.slice(0, 7)],
      };
    }),

  triggerCoffeeDrink: () => {
    const currentPose = get().characterPose;
    if (currentPose === 'drinking') return;
    set({ characterPose: 'drinking' });
    window.setTimeout(() => {
      if (get().characterPose === 'drinking') {
        set({ characterPose: 'looking' });
      }
    }, 3400);
  },

  pushNotification: (title, detail) =>
    set((state) => ({
      notifications: [
        { id: `n-${Date.now()}`, title, detail, time: formatClockTime() },
        ...state.notifications.slice(0, 6),
      ],
    })),
}));
