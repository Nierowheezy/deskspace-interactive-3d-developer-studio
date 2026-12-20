import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Headphones,
  Mail,
  Printer,
  Smartphone,
  Upload,
  User,
  X,
} from 'lucide-react';
import { CV_PDF_URL, PORTFOLIO_CONFIG } from '../../config/portfolioConfig';
import { CharacterPose, useStudioStore } from '../../store/useStudioStore';

export function DeskObjectModals() {
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const selectedBookId = useStudioStore((s) => s.selectedBookId);
  const openBook = useStudioStore((s) => s.openBook);
  const notifications = useStudioStore((s) => s.notifications);

  const characterPose = useStudioStore((s) => s.characterPose);
  const setCharacterPose = useStudioStore((s) => s.setCharacterPose);
  const wearingHeadphones = useStudioStore((s) => s.wearingHeadphones);
  const toggleHeadphones = useStudioStore((s) => s.toggleHeadphones);
  const customCharacterUrl = useStudioStore((s) => s.customCharacterUrl);
  const setCustomCharacterUrl = useStudioStore((s) => s.setCustomCharacterUrl);

  const [noteIdx, setNoteIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [glbInput, setGlbInput] = useState('');
  const [cvTab, setCvTab] = useState<'formatted' | 'sheet'>('formatted');

  if (
    activeWorkspace === 'none' ||
    activeWorkspace === 'main-monitor' ||
    activeWorkspace === 'secondary-monitor'
  ) {
    return null;
  }

  const close = () => setActiveWorkspace('none');

  // 1. SMARTPHONE VIEW
  if (activeWorkspace === 'phone') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full max-w-sm rounded-[28px] border-4 border-[#272b33] bg-[#12151b] shadow-2xl overflow-hidden text-stone-100"
        >
          <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between bg-[#161a22]">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-200">
              <Smartphone className="w-3.5 h-3.5 text-[#d4a373]" />
              <span>Studio Phone</span>
            </div>
            <button
              onClick={close}
              className="p-1.5 rounded-md hover:bg-white/10 text-stone-400 hover:text-stone-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto studio-scroll">
            <div>
              <div className="text-xs text-stone-400">Studio Owner</div>
              <div className="font-display text-lg font-semibold text-stone-100 mt-0.5">
                {PORTFOLIO_CONFIG.profile.displayName}
              </div>
              <div className="text-xs text-[#d4a373] mt-0.5">
                {PORTFOLIO_CONFIG.profile.role}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#181c24] border border-white/10">
                <div className="min-w-0">
                  <div className="text-[11px] text-stone-400">Email</div>
                  <div className="text-xs font-mono-tabular text-stone-100 truncate">
                    {PORTFOLIO_CONFIG.contact.email}
                  </div>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(PORTFOLIO_CONFIG.contact.email).catch(() => {});
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1600);
                  }}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-stone-100 shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#181c24] border border-white/10">
                <div className="text-[11px] text-stone-400">Phone · Location</div>
                <div className="text-xs font-mono-tabular text-stone-100 mt-0.5">
                  {PORTFOLIO_CONFIG.contact.phone} · {PORTFOLIO_CONFIG.contact.location}
                </div>
              </div>

              <button
                onClick={() => setActiveWorkspace('cv')}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#181c24] border border-white/10 hover:border-[#d4a373]/60 text-left transition-colors"
              >
                <div>
                  <div className="text-xs font-medium text-stone-100">Read Curriculum Vitae</div>
                  <div className="text-[11px] text-stone-400">Interactive CV, A4 Sheet &amp; PDF Download</div>
                </div>
                <FileText className="w-4 h-4 text-[#d4a373]" />
              </button>

              <button
                onClick={() => setActiveWorkspace('main-monitor')}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#181c24] border border-white/10 hover:border-white/25 text-left transition-colors"
              >
                <div>
                  <div className="text-xs font-medium text-stone-100">Open Portfolio Workstation</div>
                  <div className="text-[11px] text-stone-400">Projects · Skills · Terminal</div>
                </div>
                <Mail className="w-4 h-4 text-[#d4a373]" />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-medium text-stone-400">Recent Studio Activity</div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-[#161a22] border border-white/5 space-y-0.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-200">{n.title}</span>
                    <span className="font-mono-tabular text-[11px] text-stone-500">{n.time}</span>
                  </div>
                  <div className="text-xs text-stone-400">{n.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. ENGINEERING NOTEBOOK VIEW
  if (activeWorkspace === 'notebook') {
    const entries = PORTFOLIO_CONFIG.notebookEntries;
    const current = entries[noteIdx] ?? entries[0];
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl rounded-xl border border-[#d6cbb9] bg-[#f4efe6] text-[#26231e] shadow-2xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#dfd5c5] flex items-center justify-between bg-[#ece5d8]">
            <div>
              <h2 className="font-display text-base font-semibold">Engineering Notebook</h2>
              <p className="text-xs text-[#6e6558]">
                Studio notes, spatial proportions & technical observations
              </p>
            </div>
            <button
              onClick={close}
              className="p-1.5 rounded-md hover:bg-black/10 text-[#4a4339] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-6 pt-3 border-b border-[#dfd5c5] flex items-center gap-2 overflow-x-auto">
            {entries.map((entry, idx) => (
              <button
                key={entry.id}
                onClick={() => setNoteIdx(idx)}
                className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  idx === noteIdx
                    ? 'border-[#8c4f2b] text-[#26231e]'
                    : 'border-transparent text-[#6e6558] hover:text-[#26231e]'
                }`}
              >
                {entry.topic}
              </button>
            ))}
          </div>

          <div className="p-6 md:p-8 space-y-4 max-h-[68vh] overflow-y-auto">
            <div className="text-xs font-mono-tabular text-[#7a6f60]">
              {current.dateLabel} · {current.topic}
            </div>
            <h3 className="font-display text-xl font-semibold text-[#1f1c18]">
              {current.title}
            </h3>
            <div className="space-y-3 text-sm leading-relaxed text-[#38332c]">
              {current.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-[#dfd5c5] text-xs font-mono-tabular text-[#6e6558]">
              {current.sketchCaption}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // 3. BOOKSHELF BOOK VIEW
  if (activeWorkspace === 'book') {
    const book =
      PORTFOLIO_CONFIG.books.find((b) => b.id === selectedBookId) ??
      PORTFOLIO_CONFIG.books[0];
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl rounded-xl border border-white/15 bg-[#14181f] text-stone-100 shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#181c24]">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-200">
              <BookOpen className="w-4 h-4 text-[#d4a373]" />
              <span>Studio Reference Library</span>
            </div>
            <button
              onClick={close}
              className="p-1.5 rounded-md hover:bg-white/10 text-stone-400 hover:text-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div className="text-xs text-[#d4a373] font-medium">
              {book.topic} · {book.author}
            </div>
            <h3 className="font-display text-xl font-semibold text-stone-100">{book.title}</h3>
            <p className="text-sm text-stone-300 leading-relaxed">{book.summary}</p>

            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-stone-400">
                Applied Studio Principles
              </div>
              <ul className="space-y-2">
                {book.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="text-sm text-stone-200 flex items-start gap-2">
                    <span className="text-[#d4a373] font-mono-tabular text-xs mt-1">0{idx + 1}.</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="text-xs text-stone-400 mb-2">Browse Shelf Volumes</div>
              <div className="flex flex-wrap gap-1.5">
                {PORTFOLIO_CONFIG.books.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => openBook(b.id)}
                    className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                      b.id === book.id
                        ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                        : 'bg-[#1a1f28] text-stone-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {b.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // 4. ABOUT CHARACTER & ANIMATIONS PANEL
  if (activeWorkspace === 'about') {
    const poses: { id: CharacterPose; label: string }[] = [
      { id: 'typing', label: 'Typing' },
      { id: 'mouse', label: 'Using Mouse' },
      { id: 'looking', label: 'Looking at Monitor' },
      { id: 'leaning', label: 'Leaning Back' },
      { id: 'stretching', label: 'Stretching' },
      { id: 'drinking', label: 'Drinking Coffee' },
      { id: 'standing', label: 'Standing' },
      { id: 'sitting', label: 'Sitting' },
      { id: 'break', label: 'Taking a Break' },
    ];

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl rounded-xl border border-white/15 bg-[#13171e] text-stone-100 shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#181d26]">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-200">
              <User className="w-4 h-4 text-[#d4a373]" />
              <span>About the Studio Developer</span>
            </div>
            <button
              onClick={close}
              className="p-1.5 rounded-md hover:bg-white/10 text-stone-400 hover:text-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto studio-scroll">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-semibold text-stone-100">
                    {PORTFOLIO_CONFIG.profile.displayName}
                  </h3>
                  <p className="text-xs text-[#d4a373] mt-0.5">
                    {PORTFOLIO_CONFIG.profile.role} · {PORTFOLIO_CONFIG.profile.location}
                  </p>
                </div>
                <button
                  onClick={() => setActiveWorkspace('cv')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-stone-100 text-stone-950 hover:bg-white transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Pick Up &amp; Read CV</span>
                </button>
              </div>
              <p className="text-sm text-stone-300 mt-3 leading-relaxed">
                {PORTFOLIO_CONFIG.profile.bio}
              </p>
              <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-300">
                {PORTFOLIO_CONFIG.education.map((edu) => (
                  <div key={edu.degree} className="rounded-md bg-[#181d25] px-3 py-2 border border-white/5">
                    <div className="font-medium text-stone-100">{edu.degree}</div>
                    <div className="text-[11px] text-stone-400">{edu.institution} · {edu.year}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-300">
                  Character Animation State
                </span>
                <button
                  onClick={toggleHeadphones}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-md border transition-colors ${
                    wearingHeadphones
                      ? 'bg-[#d4a373] text-stone-950 border-[#d4a373] font-medium'
                      : 'bg-[#1a1f28] text-stone-300 border-white/15 hover:border-white/30'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>{wearingHeadphones ? 'Focus Headphones: On' : 'Put On Headphones'}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {poses.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setCharacterPose(p.id)}
                    className={`px-3 py-2 text-xs rounded-md border transition-colors ${
                      characterPose === p.id
                        ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                        : 'bg-[#191e27] text-stone-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rigged GLB Character Loader Slot */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-xs font-medium text-stone-300">
                Custom Rigged GLB Character Slot
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                Uses the built-in articulated procedural skeletal rig by default. To test an external rigged Mixamo/ReadyPlayerMe `.glb` character via GLTFLoader + AnimationMixer, select a local file or URL below:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-white/10 hover:bg-white/20 text-stone-100 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Load Local .GLB</span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setCustomCharacterUrl(URL.createObjectURL(file));
                      }
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={glbInput}
                  onChange={(e) => setGlbInput(e.target.value)}
                  placeholder="Or paste .glb URL..."
                  className="flex-1 min-w-[160px] px-3 py-1.5 text-xs rounded-md bg-[#0e1116] border border-white/10 text-stone-100 placeholder-stone-500 focus:outline-none"
                />
                <button
                  onClick={() => glbInput.trim() && setCustomCharacterUrl(glbInput.trim())}
                  className="px-3 py-1.5 text-xs rounded-md bg-stone-100 text-stone-950 font-medium hover:bg-white"
                >
                  Apply
                </button>
                {customCharacterUrl && (
                  <button
                    onClick={() => setCustomCharacterUrl(null)}
                    className="px-3 py-1.5 text-xs rounded-md border border-white/15 text-stone-300 hover:text-white"
                  >
                    Restore Built-in Rig
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // 5. PRINTED CV READER MODAL (Picked up from desk)
  if (activeWorkspace === 'cv') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 md:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full max-w-4xl h-[88vh] flex flex-col rounded-xl border border-white/15 bg-[#14171d] text-stone-100 shadow-2xl overflow-hidden"
        >
          {/* Reader Header */}
          <div className="px-4 md:px-6 py-3 border-b border-white/10 bg-[#191d25] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-4 h-4 text-[#d4a373] shrink-0" />
              <div className="min-w-0">
                <h2 className="font-display text-sm font-semibold text-stone-100 truncate">
                  Curriculum Vitae — {PORTFOLIO_CONFIG.profile.displayName}
                </h2>
                <p className="text-[11px] text-stone-400 truncate">
                  Picked up from studio desk
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0f1217] border border-white/10">
                <button
                  onClick={() => setCvTab('formatted')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    cvTab === 'formatted'
                      ? 'bg-stone-100 text-stone-950'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  Interactive CV
                </button>
                <button
                  onClick={() => setCvTab('sheet')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    cvTab === 'sheet'
                      ? 'bg-stone-100 text-stone-950'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  A4 Print Sheet
                </button>
              </div>

              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 text-stone-100 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>

              <a
                href={CV_PDF_URL}
                download="Olabode_Olaniyi_David_CV_Software_Engineer.pdf"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#d4a373] text-stone-950 hover:bg-[#dfb387] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>

              <button
                onClick={close}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-white/10 hover:bg-white/20 text-stone-100 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Return to Desk</span>
              </button>
            </div>
          </div>

          {/* Document Body */}
          {cvTab === 'sheet' ? (
            <div className="flex-1 min-h-0 overflow-y-auto studio-scroll bg-[#1a1d24] p-4 md:p-8 space-y-6">
              {/* Page 1 — Authentic A4 Paper Layout */}
              <div className="mx-auto max-w-[794px] bg-white text-[#141619] shadow-2xl border border-stone-300 px-8 py-9 md:px-14 md:py-12 space-y-5">
                <div className="flex items-start justify-between border-b-2 border-[#141619] pb-4 gap-4">
                  <div>
                    <h1 className="font-display text-2xl md:text-[26px] font-bold tracking-tight text-stone-950">
                      OLABODE OLANIYI DAVID
                    </h1>
                    <p className="text-sm font-semibold text-[#7a4b25] mt-0.5">
                      {PORTFOLIO_CONFIG.profile.role} · 6+ Years Experience
                    </p>
                  </div>
                  <div className="text-right text-[11px] leading-relaxed text-stone-700 font-mono-tabular">
                    <div>{PORTFOLIO_CONFIG.contact.location}</div>
                    <div>{PORTFOLIO_CONFIG.contact.phone}</div>
                    <div>{PORTFOLIO_CONFIG.contact.email}</div>
                    <div>{PORTFOLIO_CONFIG.contact.githubLabel}</div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-[11px] font-bold tracking-wider uppercase text-stone-900 border-b border-stone-300 pb-1">
                    Profile Summary
                  </h2>
                  <p className="text-[12.5px] leading-relaxed text-stone-800">
                    {PORTFOLIO_CONFIG.profile.bio}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-[11px] font-bold tracking-wider uppercase text-stone-900 border-b border-stone-300 pb-1">
                    Core Technical Competencies
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[12px] text-stone-800">
                    <div>
                      <span className="font-semibold text-stone-950">Languages:</span> C#, TypeScript, JavaScript, Python, SQL
                    </div>
                    <div>
                      <span className="font-semibold text-stone-950">Frameworks:</span> .NET, Node.js, React, Next.js, Angular
                    </div>
                    <div>
                      <span className="font-semibold text-stone-950">Data &amp; Cache:</span> PostgreSQL, MySQL, Redis, MongoDB
                    </div>
                    <div>
                      <span className="font-semibold text-stone-950">Cloud &amp; DevOps:</span> AWS (EC2/S3/RDS), Azure, Docker, Kubernetes, GitHub Actions
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-[11px] font-bold tracking-wider uppercase text-stone-900 border-b border-stone-300 pb-1">
                    Professional Experience (Page 1 of 2)
                  </h2>
                  {PORTFOLIO_CONFIG.experience.slice(0, 2).map((exp) => (
                    <div key={exp.id} className="space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[13px] font-bold text-stone-950">
                          {exp.role} — <span className="font-medium text-stone-700">{exp.context}</span>
                        </div>
                        <span className="text-[11px] font-mono-tabular text-stone-600">{exp.period}</span>
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-[12px] leading-relaxed text-stone-800">
                        {exp.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Page 2 — Authentic A4 Paper Layout */}
              <div className="mx-auto max-w-[794px] bg-white text-[#141619] shadow-2xl border border-stone-300 px-8 py-9 md:px-14 md:py-12 space-y-5">
                <div className="flex items-center justify-between border-b border-stone-300 pb-2 text-[11px] font-mono-tabular text-stone-500">
                  <span>OLABODE OLANIYI DAVID — CURRICULUM VITAE</span>
                  <span>Page 2 of 2</span>
                </div>

                <div className="space-y-3">
                  <h2 className="text-[11px] font-bold tracking-wider uppercase text-stone-900 border-b border-stone-300 pb-1">
                    Prior Engineering Experience
                  </h2>
                  {PORTFOLIO_CONFIG.experience.slice(2).map((exp) => (
                    <div key={exp.id} className="space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[13px] font-bold text-stone-950">
                          {exp.role} — <span className="font-medium text-stone-700">{exp.context}</span>
                        </div>
                        <span className="text-[11px] font-mono-tabular text-stone-600">{exp.period}</span>
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-[12px] leading-relaxed text-stone-800">
                        {exp.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h2 className="text-[11px] font-bold tracking-wider uppercase text-stone-900 border-b border-stone-300 pb-1">
                    Education
                  </h2>
                  {PORTFOLIO_CONFIG.education.map((edu) => (
                    <div key={edu.degree} className="flex items-baseline justify-between gap-2 text-[12.5px]">
                      <div>
                        <span className="font-semibold text-stone-950">{edu.degree}</span>
                        <span className="text-stone-700"> · {edu.institution}</span>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-stone-600">{edu.year}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h2 className="text-[11px] font-bold tracking-wider uppercase text-stone-900 border-b border-stone-300 pb-1">
                    Notable Deployed Platforms &amp; Open Source
                  </h2>
                  <p className="text-[12px] leading-relaxed text-stone-800">
                    Mintbank (Mova) Fintech · Proofmark · AI BuildFlow CLI · LibWatch v2.0 + MCP · Burnish · FreeStack Hub · TrafficGuard · Nigerian Postalcode Atlas · IDS Africa Selfcare &amp; Invoice Suite · Channels TV iWitness · FibreX Monitor — Full interactive showcase available on the 49&quot; Studio Monitor.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto studio-scroll bg-[#1e2127] p-4 md:p-8">
              <article className="mx-auto max-w-3xl bg-[#fbfaf6] text-[#17191c] rounded-sm shadow-2xl border border-[#e5dfd2] px-6 py-8 md:px-12 md:py-11 space-y-6">
                {/* CV Header */}
                <header className="text-center border-b border-stone-300 pb-5 space-y-1.5">
                  <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-stone-900">
                    OLABODE OLANIYI DAVID
                  </h1>
                  <p className="text-sm font-medium text-stone-700">
                    {PORTFOLIO_CONFIG.profile.role}
                  </p>
                  <p className="text-xs text-stone-600">
                    {PORTFOLIO_CONFIG.contact.location} · {PORTFOLIO_CONFIG.contact.phone} ·{' '}
                    <a
                      href={`mailto:${PORTFOLIO_CONFIG.contact.email}`}
                      className="underline decoration-stone-400 hover:text-stone-950"
                    >
                      {PORTFOLIO_CONFIG.contact.email}
                    </a>
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-stone-700 pt-0.5">
                    <a
                      href={PORTFOLIO_CONFIG.contact.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-stone-400 hover:text-stone-950"
                    >
                      <span>{PORTFOLIO_CONFIG.contact.linkedinLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span>·</span>
                    <a
                      href={PORTFOLIO_CONFIG.contact.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-stone-400 hover:text-stone-950"
                    >
                      <span>{PORTFOLIO_CONFIG.contact.githubLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span>·</span>
                    <a
                      href={PORTFOLIO_CONFIG.contact.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-stone-400 hover:text-stone-950"
                    >
                      <span>{PORTFOLIO_CONFIG.contact.websiteLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </header>

                {/* Professional Summary */}
                <section className="space-y-2">
                  <h2 className="text-xs font-bold tracking-wider uppercase text-stone-900 border-b border-stone-800 pb-1">
                    Professional Summary
                  </h2>
                  <p className="text-[13px] leading-relaxed text-stone-800">
                    {PORTFOLIO_CONFIG.profile.bio}
                  </p>
                </section>

                {/* Technical Skills */}
                <section className="space-y-2">
                  <h2 className="text-xs font-bold tracking-wider uppercase text-stone-900 border-b border-stone-800 pb-1">
                    Technical Skills
                  </h2>
                  <div className="space-y-1.5 text-[13px] text-stone-800">
                    <div>
                      <span className="font-semibold text-stone-900">Languages:</span> C#, TypeScript, JavaScript, Python, SQL
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900">Backend &amp; Architecture:</span> .NET, Node.js, REST &amp; GraphQL APIs, Clean Architecture, DDD, SOLID, Microservices
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900">Databases &amp; Caching:</span> PostgreSQL, MySQL, Redis, MongoDB
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900">Cloud, CI/CD &amp; DevOps:</span> AWS (EC2, S3, RDS), Azure, GCP; GitHub Actions, Jenkins, Azure DevOps, Docker, Kubernetes, Nginx, blue-green deployment
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900">Testing, Security &amp; Monitoring:</span> TDD, BDD, Jest, Cypress, Playwright, SQL injection &amp; XSS mitigation, Sentry, Grafana
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900">Frontend &amp; Practices:</span> React, Next.js, Angular; Technical leadership, code review, mentoring, Agile/Scrum, Kanban, Jira, Confluence
                    </div>
                  </div>
                </section>

                {/* Professional Experience */}
                <section className="space-y-4">
                  <h2 className="text-xs font-bold tracking-wider uppercase text-stone-900 border-b border-stone-800 pb-1">
                    Professional Experience
                  </h2>
                  {PORTFOLIO_CONFIG.experience.map((exp) => (
                    <div key={exp.id} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="text-sm font-bold text-stone-900">{exp.role}</span>
                          <span className="text-xs text-stone-600 ml-2">{exp.context}</span>
                        </div>
                        <span className="text-xs font-mono-tabular text-stone-700">
                          {exp.period}
                        </span>
                      </div>
                      <ul className="list-disc pl-5 space-y-1 text-[13px] leading-relaxed text-stone-800">
                        {exp.bullets.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>

                {/* Education */}
                <section className="space-y-2">
                  <h2 className="text-xs font-bold tracking-wider uppercase text-stone-900 border-b border-stone-800 pb-1">
                    Education
                  </h2>
                  <div className="space-y-1.5 text-[13px] text-stone-800">
                    {PORTFOLIO_CONFIG.education.map((edu) => (
                      <div key={edu.degree} className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="font-semibold text-stone-900">{edu.degree}</span>
                          <span className="text-stone-700"> — {edu.institution}</span>
                        </div>
                        <span className="text-xs font-mono-tabular text-stone-600">{edu.year}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </article>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return null;
}
