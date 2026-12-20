import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  GitBranch,
  Globe,
  Layers,
  Mail,
  Maximize2,
  Minimize2,
  Search,
  User,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_CONFIG,
  PortfolioProject,
  ProjectCategory,
} from '../../config/portfolioConfig';
import { MainMonitorTab, useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';
import { VSCodeWorkbench } from './CodeEditorModal';

const PROJECT_CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Fintech & Enterprise',
  'AI & Developer Tools',
  'Web Apps & Civic',
  'Open Source & UI',
];

function InteractiveLivePreview({ project }: { project: PortfolioProject }) {
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (project.liveDemoType !== 'shader-wave' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId = 0;
    let phase = 0;
    const draw = () => {
      phase += 0.03;
      ctx.fillStyle = '#0f1318';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath();
        ctx.strokeStyle =
          layer === 0 ? '#d4a373' : layer === 1 ? '#93c5fd' : 'rgba(226,232,240,0.28)';
        ctx.lineWidth = 1.6;
        for (let x = 0; x <= canvas.width; x += 6) {
          const y =
            canvas.height * 0.5 +
            Math.sin(x * 0.025 + phase + layer * 0.9) * (14 + layer * 4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [project.liveDemoType]);

  if (project.liveDemoType === 'audio-synth') {
    const notes = ['C4', 'D4', 'E4', 'G4', 'A4'];
    return (
      <div className="mt-3 border border-white/10 rounded-md p-2.5 bg-[#0e1116]">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-medium text-stone-300">Web Audio Synth Preview</span>
          <span className="text-[11px] font-mono-tabular text-stone-400">
            {soundEnabled ? 'Audio Active' : 'Muted'}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {notes.map((n, idx) => (
            <button
              key={n}
              onClick={() => {
                setActiveNote(idx);
                studioAudio.playKeyClick(true, idx * 2.5);
                window.setTimeout(() => setActiveNote(null), 180);
              }}
              className={`py-1.5 text-[11px] font-mono-tabular rounded border transition-colors ${
                activeNote === idx
                  ? 'bg-[#d4a373] text-stone-950 border-[#d4a373]'
                  : 'bg-[#171b22] text-stone-200 border-white/10 hover:border-white/25'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (project.liveDemoType === 'shader-wave') {
    return (
      <div className="mt-3 border border-white/10 rounded-md overflow-hidden bg-[#0e1116]">
        <div className="px-3 py-1 border-b border-white/10 flex items-center justify-between text-[11px] text-stone-400">
          <span>Stream &amp; Render Pipeline</span>
          <span className="font-mono-tabular">60 FPS</span>
        </div>
        <canvas ref={canvasRef} width={440} height={64} className="w-full h-16 block" />
      </div>
    );
  }

  return null;
}

export function MainMonitorOS() {
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const tab = useStudioStore((s) => s.mainMonitorTab);
  const setTab = useStudioStore((s) => s.setMainMonitorTab);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [projectCategory, setProjectCategory] = useState<'All' | ProjectCategory>('All');
  const [projectSearch, setProjectSearch] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (activeWorkspace !== 'main-monitor') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        e.preventDefault();
        setIsFullscreen((fs) => !fs);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWorkspace]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    return PORTFOLIO_CONFIG.projects.filter((proj) => {
      if (featuredOnly && !proj.featured) return false;
      if (projectCategory !== 'All' && proj.category !== projectCategory) return false;
      if (!q) return true;
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.subtitle.toLowerCase().includes(q) ||
        proj.summary.toLowerCase().includes(q) ||
        proj.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [projectCategory, projectSearch, featuredOnly]);

  if (activeWorkspace !== 'main-monitor') return null;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PORTFOLIO_CONFIG.contact.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center bg-black/65 ${
        isFullscreen ? 'p-0' : 'p-4 md:p-8'
      }`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.18 }}
        className={`flex flex-col bg-[#12151b] shadow-2xl overflow-hidden text-stone-100 ${
          isFullscreen
            ? 'w-screen h-screen rounded-none border-0'
            : 'w-full max-w-6xl h-[86vh] rounded-xl border border-white/15'
        }`}
      >
        {/* Top OS Window Title Bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#171b22] border-b border-white/10 gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-sm font-semibold tracking-tight text-stone-100 whitespace-nowrap">
              Niero&apos;s Space OS
            </span>
            <span className="hidden sm:inline text-xs text-stone-400 truncate">
              49&quot; Curved Ultrawide · Portfolio &amp; Projects
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Segmented Tab Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0f1217] border border-white/10">
              {(
                [
                  { id: 'projects', label: `Projects (${PORTFOLIO_CONFIG.projects.length})`, icon: Layers },
                  { id: 'ide', label: 'Markdown IDE', icon: Code2 },
                  { id: 'skills', label: 'Skills & Career', icon: User },
                  { id: 'contact', label: 'Contact', icon: Mail },
                ] as { id: MainMonitorTab; label: string; icon: typeof Layers }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-stone-100 text-stone-950'
                        : 'text-stone-400 hover:text-stone-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setIsFullscreen((fs) => !fs)}
              title={isFullscreen ? 'Exit Fullscreen (F11)' : 'Fullscreen (F11)'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 text-stone-100 transition-colors whitespace-nowrap shrink-0"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Windowed</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Fullscreen</span>
                </>
              )}
            </button>

            <button
              onClick={() => setActiveWorkspace('none')}
              aria-label="Return to 3D Studio"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 text-stone-100 transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit Monitor</span>
            </button>
          </div>
        </div>

        {/* Main Workspace Body */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {tab === 'ide' && (
            <VSCodeWorkbench
              isFullscreen={isFullscreen}
              onToggleFullscreen={() => setIsFullscreen((fs) => !fs)}
            />
          )}

          {tab === 'projects' && (
            <div className="flex-1 overflow-y-auto studio-scroll p-5 md:p-8 bg-[#101318]">
              <div className="max-w-6xl mx-auto space-y-6">
                {/* Header & GitHub Profile Link */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <div className="text-xs font-mono-tabular text-[#d4a373]">
                      Olabode Olaniyi David · @Nierowheezy
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-stone-100 mt-1">
                      Shipped Platforms, Tools &amp; Open-Source Builds
                    </h2>
                    <p className="text-sm text-stone-400 mt-1 max-w-2xl">
                      Full-stack fintech banking systems, AI developer CLIs &amp; MCP servers, civic atlases, NPM packages, and production web portals.
                    </p>
                  </div>

                  <a
                    href={PORTFOLIO_CONFIG.contact.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-100 text-stone-950 hover:bg-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Explore GitHub (@Nierowheezy)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Filter Controls & Search Bar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#151921] border border-white/10">
                    {PROJECT_CATEGORIES.map((cat) => {
                      const active = projectCategory === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setProjectCategory(cat)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-stone-100 text-stone-950'
                              : 'text-stone-300 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => setFeaturedOnly(!featuredOnly)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        featuredOnly
                          ? 'bg-[#d4a373] text-stone-950 border-[#d4a373]'
                          : 'bg-[#151921] text-stone-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {featuredOnly ? 'Featured Only: On' : 'Featured Highlights'}
                    </button>

                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        placeholder="Filter by stack, name, feature..."
                        className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#151921] border border-white/10 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-[#d4a373]/60"
                      />
                    </div>

                    <span className="text-xs font-mono-tabular text-stone-400 whitespace-nowrap">
                      {filteredProjects.length} {filteredProjects.length === 1 ? 'build' : 'builds'}
                    </span>
                  </div>
                </div>

                {/* Projects Grid */}
                {filteredProjects.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#151921] p-10 text-center space-y-2">
                    <p className="text-sm text-stone-200 font-medium">
                      No matching projects found for &quot;{projectSearch}&quot;.
                    </p>
                    <button
                      onClick={() => {
                        setProjectCategory('All');
                        setProjectSearch('');
                        setFeaturedOnly(false);
                      }}
                      className="text-xs text-[#d4a373] hover:underline"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {filteredProjects.map((proj) => (
                      <article
                        key={proj.id}
                        className="rounded-xl border border-white/10 bg-[#151921] p-5 flex flex-col justify-between transition-colors hover:border-white/20"
                      >
                        <div>
                          {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                          <div className="flex items-center justify-between gap-2 text-xs text-[#d4a373] font-medium">
                            <span className="truncate">
                              {proj.category}
                              {proj.featured ? ' · Flagship' : ''}
                            </span>
                            <span className="font-mono-tabular text-[11px] text-stone-400 shrink-0">
                              {proj.stack.slice(0, 3).join(' · ')}
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-semibold text-stone-100 mt-1.5">
                            {proj.title}
                          </h3>
                          <p className="text-xs text-stone-400 mt-0.5">{proj.subtitle}</p>

                          <p className="text-sm text-stone-300 mt-3 leading-relaxed">
                            {proj.summary}
                          </p>
                          <p className="text-xs text-stone-400 mt-2 leading-relaxed">
                            Architecture: {proj.architecture}
                          </p>

                          <InteractiveLivePreview project={proj} />
                        </div>

                        <div className="mt-4 pt-3.5 border-t border-white/10 space-y-2.5">
                          <div className="text-[11px] text-stone-400 font-mono-tabular">
                            {proj.stack.join(' / ')}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {proj.liveUrl && (
                              <a
                                href={proj.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#d4a373] text-stone-950 hover:bg-[#dfb589] text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                <span>Live Site</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}

                            {proj.repositoryUrl && (
                              <a
                                href={proj.repositoryUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-stone-100 text-xs font-medium transition-colors whitespace-nowrap"
                              >
                                <GitBranch className="w-3.5 h-3.5" />
                                <span>{proj.repositoryLabel || 'GitHub'}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}

                            {proj.extraLinks?.map((lnk) => (
                              <a
                                key={lnk.url}
                                href={lnk.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-white/12 hover:border-white/30 text-stone-300 hover:text-white text-[11px] font-medium transition-colors whitespace-nowrap"
                              >
                                <span>{lnk.label}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div className="flex-1 overflow-y-auto studio-scroll p-6 md:p-8 bg-[#101318]">
              <div className="max-w-4xl mx-auto space-y-8">
                <div>
                  <h2 className="font-display text-xl font-semibold text-stone-100">
                    Technical Capabilities &amp; Studio Focus
                  </h2>
                  <p className="text-xs text-stone-400 mt-1">
                    {PORTFOLIO_CONFIG.profile.editableNotice}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {PORTFOLIO_CONFIG.skills.map((group) => (
                    <div
                      key={group.domain}
                      className="rounded-xl border border-white/10 bg-[#151921] p-5 space-y-4"
                    >
                      <h3 className="font-display text-sm font-semibold text-stone-100">
                        {group.domain}
                      </h3>
                      <div className="space-y-3">
                        {group.items.map((item) => (
                          <div key={item.name} className="border-t border-white/5 pt-2.5">
                            <div className="text-xs font-medium text-stone-200">
                              {item.name}
                            </div>
                            <div className="text-xs text-stone-400 mt-0.5 leading-relaxed">
                              {item.focus}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-stone-100">
                      Experience &amp; Education
                    </h3>
                    <button
                      onClick={() => setActiveWorkspace('cv')}
                      className="px-3 py-1.5 text-xs font-medium rounded-md bg-stone-100 text-stone-950 hover:bg-white transition-colors"
                    >
                      Open Printed CV
                    </button>
                  </div>
                  <div className="space-y-3">
                    {PORTFOLIO_CONFIG.experience.map((exp) => (
                      <div
                        key={exp.id}
                        className="rounded-xl border border-white/10 bg-[#151921] p-5 space-y-2"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-stone-100">
                            {exp.role}
                          </span>
                          <span className="text-xs text-stone-400 font-mono-tabular">
                            {exp.context} · {exp.period}
                          </span>
                        </div>
                        <p className="text-sm text-stone-300 leading-relaxed">
                          {exp.focus}
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-stone-400 leading-relaxed">
                          {exp.bullets.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {PORTFOLIO_CONFIG.education.map((edu) => (
                      <div
                        key={edu.degree}
                        className="rounded-xl border border-white/10 bg-[#151921] p-4"
                      >
                        <div className="font-display text-sm font-semibold text-stone-100">
                          {edu.degree}
                        </div>
                        <div className="text-xs text-stone-400 mt-1">
                          {edu.institution} · {edu.year}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="flex-1 overflow-y-auto studio-scroll p-6 md:p-8 bg-[#101318]">
              <div className="max-w-xl mx-auto mt-6 rounded-xl border border-white/10 bg-[#151921] p-6 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-stone-100">
                    Studio Contact &amp; Links
                  </h2>
                  <p className="text-sm text-stone-400 mt-1">
                    {PORTFOLIO_CONFIG.profile.availability}
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-[#101318] border border-white/10">
                    <div>
                      <div className="text-xs text-stone-400">Direct Email</div>
                      <a
                        href={`mailto:${PORTFOLIO_CONFIG.contact.email}`}
                        className="text-sm font-mono-tabular text-stone-100 hover:text-[#d4a373] mt-0.5 inline-block"
                      >
                        {PORTFOLIO_CONFIG.contact.email}
                      </a>
                    </div>
                    <button
                      onClick={handleCopyEmail}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 text-stone-100 transition-colors"
                    >
                      {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-lg bg-[#101318] border border-white/10">
                      <div className="text-xs text-stone-400">Phone</div>
                      <div className="text-sm font-mono-tabular text-stone-100 mt-0.5">
                        {PORTFOLIO_CONFIG.contact.phone}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#101318] border border-white/10">
                      <div className="text-xs text-stone-400">Location</div>
                      <div className="text-sm font-mono-tabular text-stone-100 mt-0.5">
                        {PORTFOLIO_CONFIG.contact.location}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#101318] border border-white/10 space-y-2">
                    <div className="text-xs text-stone-400">GitHub, LinkedIn &amp; Web</div>
                    <div className="flex flex-col gap-1.5 text-sm font-mono-tabular">
                      <a
                        href={PORTFOLIO_CONFIG.contact.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-stone-100 hover:text-[#d4a373]"
                      >
                        <span>{PORTFOLIO_CONFIG.contact.githubLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={PORTFOLIO_CONFIG.contact.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-stone-100 hover:text-[#d4a373]"
                      >
                        <span>{PORTFOLIO_CONFIG.contact.linkedinLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={PORTFOLIO_CONFIG.contact.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-stone-100 hover:text-[#d4a373]"
                      >
                        <span>{PORTFOLIO_CONFIG.contact.websiteLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#101318] border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-stone-400">Curriculum Vitae</div>
                      <div className="text-xs text-stone-300 mt-0.5 leading-relaxed">
                        {PORTFOLIO_CONFIG.contact.note}
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveWorkspace('cv')}
                      className="px-3 py-1.5 text-xs font-medium rounded-md bg-stone-100 text-stone-950 hover:bg-white shrink-0"
                    >
                      Open CV
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
