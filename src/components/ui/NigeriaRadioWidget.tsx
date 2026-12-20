import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  GripHorizontal,
  Pause,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RadioRegion } from '../../audio/nigeriaRadio';
import { RadioPlaybackStatus, useStudioStore } from '../../store/useStudioStore';

const RADIO_REGIONS: { id: RadioRegion; short: string }[] = [
  { id: 'All', short: 'All' },
  { id: 'Lagos', short: 'Lagos' },
  { id: 'Ibadan & West', short: 'West' },
  { id: 'Abuja & North', short: 'North' },
  { id: 'Port Harcourt & South', short: 'South' },
  { id: 'Enugu & East', short: 'East' },
  { id: 'Nationwide', short: 'NG' },
];

/**
 * Crisp 60fps audio spectrum & harmonic wave canvas for the Nigerian radio player.
 */
function RadioSoundVisualizer({
  playing,
  status,
  volume,
  muted,
  compact = false,
}: {
  playing: boolean;
  status: RadioPlaybackStatus;
  volume: number;
  muted: boolean;
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ playing, status, volume, muted });
  stateRef.current = { playing, status, volume, muted };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const barCount = compact ? 10 : 28;
    const levels = new Float32Array(barCount).fill(0.08);
    const peaks = new Float32Array(barCount).fill(0.08);
    let animId = 0;

    const draw = (nowMs: number) => {
      const t = nowMs * 0.001;
      const { playing: isPlaying, status: st, volume: vol, muted: isMuted } = stateRef.current;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const effectiveGain = isMuted ? 0.28 : 0.45 + vol * 0.55;
      const isLive = isPlaying && st === 'playing';
      const isTuning = isPlaying && st === 'connecting';

      const slotW = w / barCount;
      const barW = Math.max(2, slotW * 0.62);
      const gap = (slotW - barW) * 0.5;

      // Subtle harmonic waveform backdrop when live
      if (!compact && (isLive || isTuning)) {
        ctx.beginPath();
        ctx.strokeStyle = isLive
          ? 'rgba(212, 163, 115, 0.35)'
          : 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1.4;
        for (let x = 0; x <= w; x += 4) {
          const norm = x / w;
          const amp = isLive ? h * 0.22 * effectiveGain : h * 0.08;
          const y =
            h * 0.52 +
            Math.sin(norm * 14 + t * 5.8) * amp * Math.sin(norm * Math.PI) +
            Math.cos(norm * 23 - t * 4.1) * (amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Spectrum frequency bars
      for (let i = 0; i < barCount; i++) {
        const norm = i / Math.max(1, barCount - 1);
        let target = 0.07;

        if (isLive) {
          // Bass punch on left, mid vocal groove center, crisp highs on right
          const bassEnv = Math.exp(-norm * 3.2) * (0.52 + 0.48 * Math.sin(t * 7.8));
          const midEnv =
            Math.exp(-Math.pow((norm - 0.44) / 0.28, 2)) *
            (0.45 + 0.55 * Math.abs(Math.sin(t * 6.2 + i * 0.55)));
          const highEnv =
            0.2 +
            0.55 *
              Math.abs(Math.sin(t * 11.4 + i * 1.15) * Math.cos(t * 4.7 - i * 0.35));
          const groove = 0.72 + 0.28 * Math.sin(t * 3.1 + i * 0.2);
          target = Math.min(
            0.96,
            (0.14 + (bassEnv * 0.5 + midEnv * 0.52 + highEnv * 0.34) * groove) *
              effectiveGain,
          );
        } else if (isTuning) {
          const sweep = Math.exp(-Math.pow((norm - ((t * 0.85) % 1.2) + 0.1) / 0.16, 2));
          target = 0.12 + sweep * 0.5;
        }

        levels[i] += (target - levels[i]) * (target > levels[i] ? 0.32 : 0.14);
        if (levels[i] > peaks[i]) {
          peaks[i] = levels[i];
        } else {
          peaks[i] = Math.max(levels[i], peaks[i] - 0.008);
        }

        const x = i * slotW + gap;
        const barH = Math.max(2, levels[i] * (h - 4));
        const y = h - barH;

        const grad = ctx.createLinearGradient(0, y, 0, h);
        if (isLive) {
          grad.addColorStop(0, '#f3d5a5');
          grad.addColorStop(0.55, '#d4a373');
          grad.addColorStop(1, '#8c5f35');
        } else if (isTuning) {
          grad.addColorStop(0, '#cbd5e1');
          grad.addColorStop(1, '#475569');
        } else {
          grad.addColorStop(0, '#475569');
          grad.addColorStop(1, '#262d38');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 1.5);
        ctx.fill();

        // Crisp peak cap indicator when playing
        if (!compact && (isLive || isTuning)) {
          const peakY = Math.max(1, h - peaks[i] * (h - 4) - 2);
          ctx.fillStyle = isLive ? '#fef3c7' : '#94a3b8';
          ctx.fillRect(x, peakY, barW, 1.5);
        }
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [compact]);

  return (
    <canvas
      ref={canvasRef}
      width={compact ? 58 : 284}
      height={compact ? 18 : 44}
      className={compact ? 'w-[58px] h-[18px] block shrink-0' : 'w-full h-[44px] block'}
    />
  );
}

export function NigeriaRadioWidget() {
  const radioStations = useStudioStore((s) => s.radioStations);
  const activeStationId = useStudioStore((s) => s.activeStationId);
  const radioPlaying = useStudioStore((s) => s.radioPlaying);
  const radioStatus = useStudioStore((s) => s.radioStatus);
  const radioVolume = useStudioStore((s) => s.radioVolume);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const radioLoadingDirectory = useStudioStore((s) => s.radioLoadingDirectory);
  const radioDirectoryLoaded = useStudioStore((s) => s.radioDirectoryLoaded);
  const visible = useStudioStore((s) => s.radioWidgetVisible);
  const expanded = useStudioStore((s) => s.radioWidgetExpanded);

  const setVisible = useStudioStore((s) => s.setRadioWidgetVisible);
  const setExpanded = useStudioStore((s) => s.setRadioWidgetExpanded);
  const selectRadioStation = useStudioStore((s) => s.selectRadioStation);
  const toggleRadioPlay = useStudioStore((s) => s.toggleRadioPlay);
  const setRadioVolume = useStudioStore((s) => s.setRadioVolume);
  const stepRadioStation = useStudioStore((s) => s.stepRadioStation);
  const loadAllNigeriaStations = useStudioStore((s) => s.loadAllNigeriaStations);

  const [region, setRegion] = useState<RadioRegion>('All');
  const [query, setQuery] = useState('');
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  // Sync full Nigerian directory once when widget is expanded
  useEffect(() => {
    if (expanded && !radioDirectoryLoaded && !radioLoadingDirectory) {
      void loadAllNigeriaStations();
    }
  }, [expanded, radioDirectoryLoaded, radioLoadingDirectory, loadAllNigeriaStations]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const nx = Math.max(d.minX, Math.min(d.maxX, d.origX + (e.clientX - d.startX)));
      const ny = Math.max(d.minY, Math.min(d.maxY, d.origY + (e.clientY - d.startY)));
      setOffset({ x: nx, y: ny });
    };
    const onUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        setIsDragging(false);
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

  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = cardRef.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 12;

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
      minX: rect ? offset.x + (pad - rect.left) : -vw * 0.7,
      maxX: rect ? offset.x + (vw - pad - rect.right) : 0,
      minY: rect ? offset.y + (pad - rect.top) : -50,
      maxY: rect ? offset.y + (vh - pad - rect.bottom) : vh * 0.65,
    };
    setIsDragging(true);
  };

  const activeStation = useMemo(
    () => radioStations.find((s) => s.id === activeStationId) ?? radioStations[0],
    [radioStations, activeStationId],
  );

  const filteredStations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return radioStations.filter((st) => {
      if (region !== 'All' && st.region !== region) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.city.toLowerCase().includes(q) ||
        st.frequency.toLowerCase().includes(q) ||
        st.genre.toLowerCase().includes(q) ||
        st.region.toLowerCase().includes(q)
      );
    });
  }, [radioStations, region, query]);

  const isMoved = Math.abs(offset.x) > 4 || Math.abs(offset.y) > 4;

  if (!visible) return null;

  return (
    <div
      ref={cardRef}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={`pointer-events-auto fixed right-4 md:right-6 top-16 md:top-[68px] z-20 rounded-xl bg-[#12151b]/95 border border-white/15 shadow-2xl text-stone-100 ${
        expanded ? 'w-[316px]' : 'w-[272px]'
      } ${isDragging ? 'select-none' : 'transition-[width] duration-150'}`}
    >
      {/* Draggable Header Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            onPointerDown={handleDragStart}
            onDoubleClick={() => setOffset({ x: 0, y: 0 })}
            aria-label="Drag radio player"
            title="Drag to move radio player · Double-click to reset"
            className="p-1 rounded-md text-stone-400 hover:text-white hover:bg-white/10 cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripHorizontal className="w-4 h-4" />
          </button>
          <Radio className="w-3.5 h-3.5 text-[#d4a373] shrink-0" />
          <span className="font-display text-xs font-semibold tracking-tight text-stone-100 truncate">
            Nigeria Radio
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isMoved && (
            <button
              onClick={() => setOffset({ x: 0, y: 0 })}
              title="Reset position"
              className="p-1 rounded-md text-stone-400 hover:text-white hover:bg-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          {expanded && (
            <button
              onClick={() => void loadAllNigeriaStations()}
              disabled={radioLoadingDirectory}
              title="Refresh Nigerian stations directory"
              className="p-1 rounded-md text-stone-400 hover:text-white hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${radioLoadingDirectory ? 'animate-spin' : ''}`} />
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? 'Collapse radio player' : 'Expand radio player'}
            title={expanded ? 'Collapse Radio Player' : 'Expand Radio Player'}
            className="p-1 rounded-md text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setVisible(false)}
            aria-label="Hide radio player"
            title="Hide Radio Player"
            className="p-1 rounded-md text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Collapsed Compact Bar */}
      {!expanded && activeStation && (
        <div className="flex items-center justify-between gap-2.5 px-3 py-2">
          <button
            onClick={toggleRadioPlay}
            aria-label={radioPlaying ? 'Pause radio' : 'Play radio'}
            className={`p-2 rounded-lg transition-colors shrink-0 ${
              radioPlaying
                ? 'bg-[#d4a373] text-stone-950 hover:bg-[#dfb589]'
                : 'bg-stone-100 text-stone-950 hover:bg-white'
            }`}
          >
            {radioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          <div
            onClick={() => setExpanded(true)}
            className="min-w-0 flex-1 cursor-pointer"
            title="Click to expand Nigerian radio station list"
          >
            <div className="text-xs font-medium text-stone-100 truncate">
              {activeStation.name}
            </div>
            <div className="text-[11px] font-mono-tabular text-stone-400 truncate">
              {activeStation.frequency} · {activeStation.city}
            </div>
          </div>

          <RadioSoundVisualizer
            playing={radioPlaying}
            status={radioStatus}
            volume={radioVolume}
            muted={!soundEnabled}
            compact
          />
        </div>
      )}

      {/* Expanded Full Radio Player + Sound Visuals + Nigerian Stations List */}
      {expanded && (
        <div className="p-3 space-y-2.5">
          {/* Active Station & Sound Spectrum Visualizer */}
          {activeStation && (
            <div className="rounded-lg bg-[#171b23] border border-white/10 p-2.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-xs font-semibold text-stone-100 truncate">
                      {activeStation.name}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-[#d4a373] shrink-0">
                      {activeStation.frequency}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-400 truncate mt-0.5">
                    {activeStation.city} · {activeStation.genre}
                  </div>
                </div>
                <span className="text-[11px] font-mono-tabular text-stone-300 shrink-0">
                  {radioStatus === 'playing'
                    ? 'Live'
                    : radioStatus === 'connecting'
                      ? 'Tuning'
                      : radioStatus === 'error'
                        ? 'Retry'
                        : 'Ready'}
                </span>
              </div>

              {/* Animated Spectrum Equalizer & Harmonic Wave */}
              <div className="rounded-md bg-[#0e1117] border border-white/8 px-2 py-1.5">
                <RadioSoundVisualizer
                  playing={radioPlaying}
                  status={radioStatus}
                  volume={radioVolume}
                  muted={!soundEnabled}
                />
              </div>

              {/* Playback & Volume Controls */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => stepRadioStation(-1)}
                    title="Previous station"
                    className="p-1.5 rounded-md bg-[#202632] hover:bg-white/15 text-stone-200 transition-colors"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={toggleRadioPlay}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      radioPlaying
                        ? 'bg-[#d4a373] text-stone-950 hover:bg-[#dfb589]'
                        : 'bg-stone-100 text-stone-950 hover:bg-white'
                    }`}
                  >
                    {radioPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => stepRadioStation(1)}
                    title="Next station"
                    className="p-1.5 rounded-md bg-[#202632] hover:bg-white/15 text-stone-200 transition-colors"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                  )}
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={radioVolume}
                    onChange={(e) => setRadioVolume(parseFloat(e.target.value))}
                    aria-label="Radio volume"
                    className="w-16 accent-[#d4a373]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Search & Region Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Rhythm FM, Cool FM, Lagos..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md bg-[#181c24] border border-white/10 text-stone-100 placeholder-stone-500 focus:outline-none focus:border-[#d4a373]/60"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {RADIO_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => setRegion(reg.id)}
                  className={`px-2 py-1 text-[11px] rounded-md border transition-colors whitespace-nowrap ${
                    region === reg.id
                      ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                      : 'bg-[#181c24] text-stone-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  {reg.short}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Nigerian Station Directory */}
          <div className="max-h-48 overflow-y-auto studio-scroll divide-y divide-white/5 border border-white/10 rounded-lg bg-[#0f1218]">
            {filteredStations.length === 0 ? (
              <div className="p-3 text-xs text-stone-400 text-center">
                No Nigerian stations match &quot;{query}&quot;.
              </div>
            ) : (
              filteredStations.map((station) => {
                const isSelected = station.id === activeStationId;
                const isThisPlaying = isSelected && radioPlaying;
                return (
                  <button
                    key={station.id}
                    onClick={() => {
                      if (isSelected) {
                        toggleRadioPlay();
                      } else {
                        selectRadioStation(station.id, true);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 text-left transition-colors ${
                      isSelected ? 'bg-[#d4a373]/15' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-xs font-medium truncate ${
                            isSelected ? 'text-[#d4a373]' : 'text-stone-100'
                          }`}
                        >
                          {station.name}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-stone-400 shrink-0">
                          {station.frequency}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400 truncate">
                        {station.city} · {station.genre}
                      </div>
                    </div>

                    <span
                      className={`p-1.5 rounded-md shrink-0 transition-colors ${
                        isThisPlaying
                          ? 'bg-[#d4a373] text-stone-950'
                          : 'bg-white/8 text-stone-300'
                      }`}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
