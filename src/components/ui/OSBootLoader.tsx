import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  FileText,
  Film,
  Monitor,
  Radio,
  RotateCw,
  Terminal,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';

type OSVariant = 'macos' | 'windows' | 'linux';

const OS_VARIANTS: OSVariant[] = ['macos', 'windows', 'linux'];

const OS_META: Record<
  OSVariant,
  { label: string; subtitle: string; bootSteps: string[] }
> = {
  macos: {
    label: 'macOS Sequoia · Studio Edition',
    subtitle: 'Apple Silicon · Metal 3D Compositor',
    bootSteps: [
      'Initializing workstation environment...',
      'Mounting 3D studio & Lagos UTC+1 clock...',
      'Preparing interactive portfolio tour...',
    ],
  },
  windows: {
    label: 'Windows 11 Pro · Studio Workstation',
    subtitle: 'DirectX WebGL2 · Spatial Desktop',
    bootSteps: [
      'Starting Windows Studio Kernel...',
      'Loading desk peripherals & Nigeria FM Radio...',
      'Preparing interactive portfolio tour...',
    ],
  },
  linux: {
    label: 'NieroOS Linux 6.12 LTS',
    subtitle: 'Wayland 3D Shell · x86_64',
    bootSteps: [
      '[  OK  ] Started Three.js WebGL2 Studio Compositor.',
      '[  OK  ] Mounted Olabode_Olaniyi_David_CV.pdf on Desk.',
      '[  OK  ] Synced Africa/Lagos (UTC+1) Wall Clock.',
      '[  OK  ] Initialized Nigeria FM Radio Daemon.',
      '[  OK  ] Reached target Niero’s Interactive Portfolio.',
    ],
  },
};

function MacOSCrest() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-16 h-16 text-stone-100"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="8"
        y="10"
        width="48"
        height="44"
        rx="12"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M32 10V54"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.65"
      />
      <circle cx="21" cy="26" r="2.5" fill="currentColor" />
      <circle cx="43" cy="26" r="2.5" fill="currentColor" />
      <path
        d="M21 39C24.5 43 39.5 43 43 39"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WindowsTiles() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="w-14 h-14 text-[#38bdf8]"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="18.5" height="18.5" rx="1.5" />
      <rect x="25.5" y="4" width="18.5" height="18.5" rx="1.5" opacity="0.9" />
      <rect x="4" y="25.5" width="18.5" height="18.5" rx="1.5" opacity="0.9" />
      <rect x="25.5" y="25.5" width="18.5" height="18.5" rx="1.5" opacity="0.8" />
    </svg>
  );
}

export function OSBootLoader() {
  const bootComplete = useStudioStore((s) => s.bootComplete);
  const dismissBootOverlay = useStudioStore((s) => s.dismissBootOverlay);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);

  const [osVariant, setOsVariant] = useState<OSVariant>(
    () => OS_VARIANTS[Math.floor(Math.random() * OS_VARIANTS.length)],
  );
  const [phase, setPhase] = useState<'booting' | 'welcome'>('booting');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (bootComplete || phase !== 'booting') return;

    const start = performance.now();
    const durationMs = 2250;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth non-linear OS boot curve
      const eased = t < 0.7 ? t * 1.1 : 0.77 + (t - 0.7) * 0.767;
      setProgress(Math.min(100, Math.round(eased * 100)));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        window.setTimeout(() => setPhase('welcome'), 220);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [bootComplete, phase, osVariant]);

  const handleEnter = (startTour: boolean) => {
    studioAudio.unlock(soundEnabled);
    dismissBootOverlay(startTour);
  };

  const handleSwitchOS = () => {
    const others = OS_VARIANTS.filter((o) => o !== osVariant);
    const next = others[Math.floor(Math.random() * others.length)];
    setOsVariant(next);
    setProgress(0);
    setPhase('booting');
  };

  const meta = OS_META[osVariant];
  const activeStepIndex = Math.min(
    meta.bootSteps.length - 1,
    Math.floor((progress / 100) * meta.bootSteps.length),
  );

  return (
    <AnimatePresence>
      {!bootComplete && (
        <motion.div
          key="os-boot-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-4 select-none ${
            osVariant === 'macos'
              ? 'bg-[#050608]'
              : osVariant === 'windows'
                ? 'bg-[#070a10]'
                : 'bg-[#090d12]'
          } text-stone-100`}
        >
          {phase === 'booting' ? (
            <div className="w-full max-w-lg flex flex-col items-center text-center">
              {/* MAC OS BOOT */}
              {osVariant === 'macos' && (
                <div className="flex flex-col items-center gap-7">
                  <MacOSCrest />
                  <div className="space-y-1.5">
                    <p className="font-display text-sm font-medium tracking-tight text-stone-100">
                      Welcome to Niero&apos;s Portfolio
                    </p>
                    <p className="font-mono-tabular text-[11px] text-stone-400">
                      {meta.label}
                    </p>
                  </div>
                  <div className="w-56 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-stone-100 rounded-full transition-[width] duration-75"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-stone-400">
                    {meta.bootSteps[activeStepIndex]}
                  </p>
                </div>
              )}

              {/* WINDOWS 11 BOOT */}
              {osVariant === 'windows' && (
                <div className="flex flex-col items-center gap-7">
                  <WindowsTiles />
                  <div className="space-y-1.5">
                    <p className="font-display text-sm font-medium tracking-tight text-stone-100">
                      Welcome to Niero&apos;s Portfolio
                    </p>
                    <p className="font-mono-tabular text-[11px] text-sky-300/80">
                      {meta.label}
                    </p>
                  </div>
                  <div className="relative w-9 h-9">
                    <svg className="w-9 h-9 animate-spin text-[#38bdf8]" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.18"
                        strokeWidth="3"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray="34 60"
                      />
                    </svg>
                  </div>
                  <p className="text-xs text-stone-400 font-mono-tabular">
                    {meta.bootSteps[activeStepIndex]} ({progress}%)
                  </p>
                </div>
              )}

              {/* LINUX SYSTEMD BOOT */}
              {osVariant === 'linux' && (
                <div className="w-full max-w-lg text-left space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono-tabular text-xs">
                      <Terminal className="w-4 h-4" />
                      <span>{meta.label}</span>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-stone-400">
                      tty1 · {progress}%
                    </span>
                  </div>

                  <div className="rounded-lg bg-[#0d1219] border border-white/10 p-3.5 font-mono-tabular text-[11px] leading-relaxed space-y-1 min-h-[126px]">
                    <div className="text-stone-400">
                      niero@space:~$ booting interactive 3d portfolio...
                    </div>
                    {meta.bootSteps.slice(0, activeStepIndex + 1).map((line, i) => (
                      <div key={i} className="text-stone-200">
                        <span className="text-emerald-400">{line.slice(0, 8)}</span>
                        <span>{line.slice(8)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-[width] duration-75"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={() => setPhase('welcome')}
                className="mt-10 text-xs text-stone-500 hover:text-stone-200 transition-colors font-mono-tabular"
              >
                Skip boot →
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="w-full max-w-lg rounded-2xl bg-[#12151b] border border-white/15 p-6 md:p-7 shadow-2xl space-y-5"
            >
              {/* OS Boot Identity Header */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-stone-400">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#d4a373]" />
                  <span>{meta.label}</span>
                </div>
                <button
                  onClick={handleSwitchOS}
                  title="Preview another randomized OS boot (macOS / Windows / Linux)"
                  className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-stone-400 hover:text-stone-100 transition-colors"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Reboot OS</span>
                </button>
              </div>

              {/* Welcome Copy */}
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-stone-100">
                  Welcome to Niero&apos;s Portfolio
                </h1>
                <p className="text-sm text-stone-300">
                  Olabode Olaniyi David · Software Engineer — Interactive 3D Studio
                </p>
              </div>

              {/* Guided Tour & Studio Capabilities Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#171b23] border border-white/10 p-3 space-y-1">
                  <Film className="w-4 h-4 text-[#d4a373]" />
                  <div className="font-medium text-stone-100">Guided Tour</div>
                  <p className="text-[11px] text-stone-400 leading-snug">
                    Glide across the 49&quot; monitor, keyboard &amp; studio room.
                  </p>
                </div>
                <div className="rounded-xl bg-[#171b23] border border-white/10 p-3 space-y-1">
                  <FileText className="w-4 h-4 text-[#d4a373]" />
                  <div className="font-medium text-stone-100">Desk &amp; CV</div>
                  <p className="text-[11px] text-stone-400 leading-snug">
                    Click the printed CV, displays, notebook, or phone.
                  </p>
                </div>
                <div className="rounded-xl bg-[#171b23] border border-white/10 p-3 space-y-1">
                  <Radio className="w-4 h-4 text-[#d4a373]" />
                  <div className="font-medium text-stone-100">Nigeria Radio</div>
                  <p className="text-[11px] text-stone-400 leading-snug">
                    Stream Lagos &amp; Nigerian stations live on the studio speakers.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  onClick={() => handleEnter(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#d4a373] hover:bg-[#dfb589] text-stone-950 font-medium text-sm transition-colors shadow-lg"
                >
                  <Film className="w-4 h-4" />
                  <span>Take Studio Tour</span>
                </button>
                <button
                  onClick={() => handleEnter(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/12 text-stone-100 font-medium text-sm transition-colors"
                >
                  <Compass className="w-4 h-4" />
                  <span>Enter Workspace</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Tip: Press H anytime to hide or show all controls</span>
                </span>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
