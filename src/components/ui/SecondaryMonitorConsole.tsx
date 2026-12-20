import { motion } from 'motion/react';
import { Activity, Cpu, Pause, Play, StepForward, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';

export function SecondaryMonitorConsole() {
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const agentEvents = useStudioStore((s) => s.agentEvents);
  const agentModeActive = useStudioStore((s) => s.agentModeActive);
  const setAgentModeActive = useStudioStore((s) => s.setAgentModeActive);
  const stepAgentSimulation = useStudioStore((s) => s.stepAgentSimulation);
  const timeOfDay = useStudioStore((s) => s.timeOfDay);
  const weather = useStudioStore((s) => s.weather);
  const characterPose = useStudioStore((s) => s.characterPose);

  if (activeWorkspace !== 'secondary-monitor') return null;

  const simMetrics = [
    { label: 'CPU Utilization (Simulated)', value: '38%', pct: 38 },
    { label: 'Unified Memory (Simulated)', value: '19.5 / 32.0 GB', pct: 61 },
    { label: 'Frame Budget (Simulated)', value: '16.6 ms', pct: 28 },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-xl border border-white/15 bg-[#101318] shadow-2xl overflow-hidden text-stone-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#161a22] border-b border-white/10">
          <div>
            <h2 className="font-display text-sm font-semibold text-stone-100">
              Secondary Monitor · System & Agent Activity
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Simulated workstation telemetry & deterministic demo agent stream
            </p>
          </div>
          <button
            onClick={() => setActiveWorkspace('none')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 text-stone-100 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-5 space-y-6">
          {/* Simulated Hardware Metrics */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-300">
                <Cpu className="w-3.5 h-3.5 text-[#d4a373]" />
                <span>Workstation Telemetry (Simulated Data)</span>
              </div>
              <span className="text-xs font-mono-tabular text-stone-400">
                {timeOfDay} · {weather} · pose:{characterPose}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {simMetrics.map((m) => (
                <div
                  key={m.label}
                  className="p-3.5 rounded-lg border border-white/10 bg-[#151921]"
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-stone-300">{m.label}</span>
                    <span className="font-mono-tabular text-stone-100">{m.value}</span>
                  </div>
                  <div className="h-2 w-full rounded bg-[#0c0f14] overflow-hidden">
                    <div
                      className="h-full bg-[#d4a373] transition-all duration-300"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* AI Agent Activity Mode */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-stone-200">
                  <Activity className="w-3.5 h-3.5 text-[#d4a373]" />
                  <span>AI Agent Activity Stream (Deterministic Demo)</span>
                </div>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Demo events cycle through Research, Coding, Testing, Reviewing, Writing, and Deploying. Does not execute live external LLM calls.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAgentModeActive(!agentModeActive)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-white/15 bg-[#181d26] hover:bg-[#202632] text-stone-100 transition-colors"
                >
                  {agentModeActive ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause Stream</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume Stream</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => stepAgentSimulation()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-stone-100 text-stone-950 hover:bg-white transition-colors"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>Next Event</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {agentEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3.5 rounded-lg border border-white/10 bg-[#151921] space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tabular font-medium text-[#d4a373]">
                      {evt.task} · {evt.agentName}
                    </span>
                    <span className="font-mono-tabular text-stone-400">
                      {evt.timestamp} · Simulated
                    </span>
                  </div>
                  <div className="text-sm text-stone-200">{evt.detail}</div>
                  <div className="text-xs font-mono-tabular text-stone-400">
                    Target: {evt.fileTarget}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Skills Summary */}
          <section className="pt-2 border-t border-white/10">
            <h3 className="font-display text-xs font-semibold text-stone-300 mb-2">
              Active Studio Technical Stack
            </h3>
            <div className="text-xs text-stone-400 leading-relaxed">
              {PORTFOLIO_CONFIG.skills
                .flatMap((g) => g.items.map((i) => i.name))
                .join(' · ')}
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
