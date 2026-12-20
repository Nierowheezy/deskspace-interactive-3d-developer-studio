import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Compartment, EditorState, Extension } from '@codemirror/state';
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  redo,
  undo,
} from '@codemirror/commands';
import {
  bracketMatching,
  foldAll,
  foldGutter,
  foldKeymap,
  indentOnInput,
  unfoldAll,
} from '@codemirror/language';
import {
  gotoLine,
  highlightSelectionMatches,
  openSearchPanel,
  search,
  searchKeymap,
} from '@codemirror/search';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  AlertCircle,
  Bold,
  Braces,
  Check,
  Code,
  Code2,
  Columns2,
  Command,
  Copy,
  Download,
  Eye,
  FileCode2,
  FilePlus2,
  Files,
  FileText,
  FolderOpen,
  GitBranch,
  Heading2,
  Italic,
  Link2,
  List,
  ListTree,
  Maximize2,
  Minimize2,
  Play,
  Quote,
  Redo2,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  Table,
  Terminal as TerminalIcon,
  Trash2,
  Undo2,
  WrapText,
  X,
} from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../audio/studioAudio';

export interface WorkspaceFile {
  id: string;
  name: string;
  path: string;
  group: 'docs' | 'snippets' | 'config';
  language: 'markdown' | 'typescript' | 'json';
  content: string;
  custom?: boolean;
}

export interface CodeSnippetPreset {
  id: string;
  title: string;
  subtitle: string;
  language: 'typescript' | 'markdown' | 'json';
  fileName: string;
  code: string;
}

type ActivityPanel = 'explorer' | 'search' | 'snippets' | 'outline' | 'settings';
type ViewMode = 'code' | 'split' | 'preview';
type BottomTab = 'terminal' | 'problems' | 'output';

const STORAGE_KEY = 'niero_vscode_cm6_workspace_v2';

const CODE_SNIPPETS: CodeSnippetPreset[] = [
  {
    id: 'mintbank-ledger',
    title: 'ACID Double-Entry Transfer',
    subtitle: 'Mintbank · PostgreSQL row-locked ledger pattern',
    language: 'typescript',
    fileName: 'mintbank-ledger.ts',
    code: `export interface TransferInput {
  idempotencyKey: string;
  fromAccountId: string;
  toAccountId: string;
  amountKobo: number;
}

export async function executeLedgerTransfer(input: TransferInput) {
  if (input.amountKobo <= 0) {
    throw new Error('Transfer amount must be positive');
  }
  if (input.fromAccountId === input.toAccountId) {
    throw new Error('Source and destination accounts must differ');
  }

  // Row-locked PostgreSQL transaction guarantees zero double-spend
  const entries = [
    { accountId: input.fromAccountId, direction: 'DEBIT', amount: input.amountKobo },
    { accountId: input.toAccountId, direction: 'CREDIT', amount: input.amountKobo },
  ] as const;

  return {
    status: 'COMMITTED',
    idempotencyKey: input.idempotencyKey,
    entries,
    timestamp: new Date().toISOString(),
  };
}`,
  },
  {
    id: 'proofmark-webhook',
    title: 'Paystack Webhook & Revenue Proof',
    subtitle: 'Proofmark · HMAC-SHA512 verification & D1 badge',
    language: 'typescript',
    fileName: 'proofmark-paystack.ts',
    code: `export interface VerifiedRevenueProof {
  merchantHandle: string;
  verifiedVolumeNgn: number;
  signatureValid: boolean;
  issuedAt: string;
}

export function buildTractionProof(
  handle: string,
  settledAmountKobo: number,
  signatureHeader: string,
): VerifiedRevenueProof {
  const signatureValid = signatureHeader.trim().length >= 32;
  if (!signatureValid) {
    throw new Error('Invalid Paystack webhook signature');
  }

  return {
    merchantHandle: handle,
    verifiedVolumeNgn: Math.round(settledAmountKobo / 100),
    signatureValid,
    issuedAt: new Date().toISOString(),
  };
}`,
  },
  {
    id: 'fibrex-monitor',
    title: 'FibreX Link Telemetry Evaluator',
    subtitle: 'FibreX Monitor · Latency & packet-loss thresholds',
    language: 'typescript',
    fileName: 'fibrex-telemetry.ts',
    code: `export interface LinkSample {
  nodeId: string;
  rttMs: number;
  packetLossPct: number;
}

export function evaluateLinkHealth(sample: LinkSample) {
  if (sample.packetLossPct >= 5 || sample.rttMs > 180) {
    return { nodeId: sample.nodeId, state: 'DEGRADED', escalate: true };
  }
  if (sample.rttMs > 90 || sample.packetLossPct > 1) {
    return { nodeId: sample.nodeId, state: 'ELEVATED', escalate: false };
  }
  return { nodeId: sample.nodeId, state: 'NOMINAL', escalate: false };
}`,
  },
  {
    id: 'rfc-markdown',
    title: 'Engineering Architecture RFC',
    subtitle: 'Markdown template with table & checklist',
    language: 'markdown',
    fileName: 'rfc-template.md',
    code: `# RFC: Service Reliability & Caching

## Context
Reduce p95 API latency by introducing read-through Redis caching and idempotent webhook ingestion.

| Metric | Baseline | Target |
| --- | --- | --- |
| p95 Latency | 240ms | < 85ms |
| Payment Success | 94.2% | > 99.1% |

## Rollout Checklist
- [x] Add idempotency key constraint
- [ ] Enable blue-green canary routing
- [ ] Monitor Grafana error budget
`,
  },
];

const INITIAL_WORKSPACE_FILES: WorkspaceFile[] = [
  {
    id: 'readme-md',
    name: 'README.md',
    path: 'README.md',
    group: 'docs',
    language: 'markdown',
    content: `# Olabode Olaniyi David — Software Engineer

Welcome to **Niero's Space** interactive VS Code workspace. Browse code snippets, edit Markdown with live preview, run Find & Replace (\`Ctrl+F\`), open the Command Palette (\`Ctrl+Shift+P\`), or expand to **Fullscreen**.

## Engineering Focus

- **Systems & Fintech**: Payment orchestration, double-entry ledgers, KYC/AML compliance, and high-availability APIs.
- **Full-Stack Delivery**: TypeScript, React, Next.js, Node.js, C#/.NET, PostgreSQL, Redis, and Docker.
- **Technical Leadership**: Owning technical design, code quality, CI/CD automation, and mentoring teams.

## Featured Production Highlights

| Platform | Domain | Core Stack |
| --- | --- | --- |
| [Mintbank (Mova)](https://mova-ui.onrender.com) | Digital Banking | React 19, Express, Prisma, PostgreSQL, Stripe |
| [Proofmark](https://proofmark-ten.vercel.app/) | Founder Traction | Next.js, Cloudflare Workers, D1, Paystack |
| [FibreX Monitor](https://github.com/Nierowheezy/FibreX-Monitor) | Network Telemetry | TypeScript, Node.js, Real-time Monitoring |
| [Nigerian Postcode Atlas](https://nigerian-postalcode-atlas.vercel.app/) | Civic Geospatial | React, TypeScript, Spatial Indexing |

## Sample TypeScript Service Pattern

\`\`\`ts
export async function settleLedgerTransfer(idempotencyKey: string, amountKobo: number) {
  if (amountKobo <= 0) throw new Error("Amount must be positive");
  return { status: "COMMITTED", idempotencyKey, amountKobo };
}
\`\`\`

> Tip: Use the **Fullscreen** button in the top-right bar to expand out of the centered modal, or click **Snippets** on the left activity bar to inspect real project code.
`,
  },
  {
    id: 'projects-md',
    name: 'PROJECTS.md',
    path: 'docs/PROJECTS.md',
    group: 'docs',
    language: 'markdown',
    content: `# Shipped Projects Directory (${PORTFOLIO_CONFIG.projects.length} Builds)

Explore selected engineering platforms built across **Fintech**, **AI Developer Tooling**, and **Civic Web Systems**.

${PORTFOLIO_CONFIG.projects
  .slice(0, 12)
  .map(
    (p, idx) => `## ${idx + 1}. ${p.title}
*${p.subtitle}* · \`${p.category}\`

${p.summary}

- **Stack**: ${p.stack.join(', ')}${p.liveUrl ? `\n- **Live URL**: [${p.liveUrl}](${p.liveUrl})` : ''}${p.repositoryUrl ? `\n- **Repository**: [${p.repositoryLabel || 'GitHub'}](${p.repositoryUrl})` : ''}
`,
  )
  .join('\n')}`,
  },
  {
    id: 'architecture-md',
    name: 'ARCHITECTURE.md',
    path: 'docs/ARCHITECTURE.md',
    group: 'docs',
    language: 'markdown',
    content: `# Niero's Space — 3D Studio Architecture

## 1. Central State (Zustand)
- Synchronizes 3D meshes, camera presets, character pose, Nigerian live radio streams, room scale, and OS overlays.
- Recalibrates Rapier rigid-body room colliders dynamically when the workspace expands or shrinks.

## 2. Modular 3D Subsystems
1. \`StudioRoom\`: Oak floor, plaster walls, motorized blinds, Lagos UTC+1 wall clock, and city skyline.
2. \`DeveloperWorkstation\`: Curved 49" monitor, vertical code display, RGB mechanical keyboard, and printable A4 CV.
3. \`DeveloperCharacter\`: Articulated upper/lower body rig with constrained table/floor ergonomics.
4. \`PhysicsProps\`: Rapier physics rigid-body desk accessories and floor studio sphere.

---

- [x] Interactive 3D desk & draggable workspace objects
- [x] Real-time Nigerian Radio player with procedural waveform
- [x] Dynamic room scaling with synchronized Rapier bounds
- [x] CodeMirror 6 VS Code Editor with Fullscreen & Split Markdown Preview
`,
  },
  {
    id: 'mintbank-ledger-ts',
    name: 'mintbank-ledger.ts',
    path: 'snippets/mintbank-ledger.ts',
    group: 'snippets',
    language: 'typescript',
    content: CODE_SNIPPETS[0].code,
  },
  {
    id: 'proofmark-paystack-ts',
    name: 'proofmark-paystack.ts',
    path: 'snippets/proofmark-paystack.ts',
    group: 'snippets',
    language: 'typescript',
    content: CODE_SNIPPETS[1].code,
  },
  {
    id: 'fibrex-telemetry-ts',
    name: 'fibrex-telemetry.ts',
    path: 'snippets/fibrex-telemetry.ts',
    group: 'snippets',
    language: 'typescript',
    content: CODE_SNIPPETS[2].code,
  },
  {
    id: 'about-ts',
    name: 'about.ts',
    path: 'src/config/about.ts',
    group: 'config',
    language: 'typescript',
    content: `export const profile = {
  name: "${PORTFOLIO_CONFIG.profile.displayName}",
  role: "${PORTFOLIO_CONFIG.profile.role}",
  location: "${PORTFOLIO_CONFIG.profile.location}",
  github: "${PORTFOLIO_CONFIG.contact.githubUrl}",
  availability: "${PORTFOLIO_CONFIG.profile.availability}",
  summary:
    "${PORTFOLIO_CONFIG.profile.bio}",
};
`,
  },
  {
    id: 'projects-json',
    name: 'projects.json',
    path: 'src/config/projects.json',
    group: 'config',
    language: 'json',
    content: JSON.stringify(
      PORTFOLIO_CONFIG.projects.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        liveUrl: p.liveUrl,
        repositoryUrl: p.repositoryUrl,
        stack: p.stack,
      })),
      null,
      2,
    ),
  },
  {
    id: 'skills-ts',
    name: 'skills.ts',
    path: 'src/config/skills.ts',
    group: 'config',
    language: 'typescript',
    content: `export const technicalCapabilities = ${JSON.stringify(
      PORTFOLIO_CONFIG.skills.map((g) => ({
        domain: g.domain,
        tools: g.items.map((i) => i.name),
      })),
      null,
      2,
    )};
`,
  },
];

function loadInitialFiles(): WorkspaceFile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WORKSPACE_FILES;
    const saved = JSON.parse(raw) as Record<
      string,
      { content: string; name?: string; language?: WorkspaceFile['language']; custom?: boolean }
    >;
    const merged = INITIAL_WORKSPACE_FILES.map((file) => {
      const entry = saved[file.id];
      return entry ? { ...file, content: entry.content } : file;
    });
    const customFiles: WorkspaceFile[] = Object.entries(saved)
      .filter(([id, val]) => val.custom && !INITIAL_WORKSPACE_FILES.some((f) => f.id === id))
      .map(([id, val]) => {
        const name = val.name || `${id}.md`;
        const language: WorkspaceFile['language'] =
          val.language ??
          (name.endsWith('.json')
            ? 'json'
            : name.endsWith('.ts') || name.endsWith('.tsx') || name.endsWith('.js')
              ? 'typescript'
              : 'markdown');
        return {
          id,
          name,
          path: `notes/${name}`,
          group: language === 'markdown' ? 'docs' : 'snippets',
          language,
          content: val.content,
          custom: true,
        };
      });
    return [...merged, ...customFiles];
  } catch {
    return INITIAL_WORKSPACE_FILES;
  }
}

function saveFilesToStorage(files: WorkspaceFile[]) {
  try {
    const payload: Record<
      string,
      { content: string; name?: string; language?: WorkspaceFile['language']; custom?: boolean }
    > = {};
    for (const f of files) {
      const original = INITIAL_WORKSPACE_FILES.find((orig) => orig.id === f.id);
      if (f.custom || (original && original.content !== f.content)) {
        payload[f.id] = {
          content: f.content,
          name: f.name,
          language: f.language,
          custom: f.custom,
        };
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern =
    /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*|_[^_]+_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold text-stone-100">
          {renderInlineMarkdown(token.slice(2, -2))}
        </strong>,
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      nodes.push(
        <del key={keyIdx++} className="line-through text-stone-500">
          {token.slice(2, -2)}
        </del>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={keyIdx++}
          className="px-1.5 py-0.5 rounded bg-[#2d2d30] text-[#ce9178] font-mono text-[12px]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, rawHref] = linkMatch;
        const safeHref = /^https?:\/\/|^mailto:|^#/i.test(rawHref.trim()) ? rawHref.trim() : '#';
        nodes.push(
          <a
            key={keyIdx++}
            href={safeHref}
            target={safeHref.startsWith('#') ? undefined : '_blank'}
            rel={safeHref.startsWith('#') ? undefined : 'noreferrer'}
            className="text-[#4fc1ff] hover:underline"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      nodes.push(
        <em key={keyIdx++} className="italic text-stone-200">
          {renderInlineMarkdown(token.slice(1, -1))}
        </em>,
      );
    } else {
      nodes.push(token);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function MarkdownPreview({
  content,
  onToggleCheckbox,
}: {
  content: string;
  onToggleCheckbox?: (lineIndex: number) => void;
}) {
  const blocks = useMemo(() => {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim() || 'text';
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        elements.push(
          <div
            key={`code-${i}`}
            className="my-3 rounded-md border border-[#333333] bg-[#141414] overflow-hidden"
          >
            <div className="px-3 py-1 bg-[#252526] border-b border-[#333333] text-[11px] font-mono text-stone-400">
              <span>{lang}</span>
            </div>
            <pre className="p-3 text-[12px] leading-5 font-mono text-[#d4d4d4] overflow-x-auto">
              <code>{codeLines.join('\n')}</code>
            </pre>
          </div>,
        );
        continue;
      }

      if (!trimmed) {
        i += 1;
        continue;
      }

      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        elements.push(<hr key={`hr-${i}`} className="my-5 border-[#333333]" />);
        i += 1;
        continue;
      }

      const headingMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2];
        const cls =
          level === 1
            ? 'text-xl font-semibold text-stone-100 pb-2 mb-3 border-b border-[#333333] mt-1'
            : level === 2
              ? 'text-base font-semibold text-stone-100 mt-5 mb-2'
              : level === 3
                ? 'text-sm font-semibold text-[#d4a373] mt-4 mb-1.5'
                : 'text-xs font-semibold text-stone-200 mt-3 mb-1';
        elements.push(
          <div key={`h-${i}`} className={cls}>
            {renderInlineMarkdown(text)}
          </div>,
        );
        i += 1;
        continue;
      }

      if (
        trimmed.startsWith('|') &&
        i + 1 < lines.length &&
        /^\s*\|?[\s:-]+\|/.test(lines[i + 1])
      ) {
        const parseRow = (row: string) =>
          row
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim());
        const headers = parseRow(line);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseRow(lines[i]));
          i += 1;
        }
        elements.push(
          <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-md border border-[#333333]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#252526] text-stone-200">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-3 py-2 font-semibold border-b border-[#333333]">
                      {renderInlineMarkdown(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d2d30]">
                {rows.map((r, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/5">
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-stone-300">
                        {renderInlineMarkdown(r[cIdx] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }

      if (trimmed.startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        elements.push(
          <blockquote
            key={`q-${i}`}
            className="my-3 px-3.5 py-2.5 rounded-md bg-[#252526] border border-[#333333] text-xs text-stone-300 leading-relaxed"
          >
            {renderInlineMarkdown(quoteLines.join(' '))}
          </blockquote>,
        );
        continue;
      }

      if (/^[-*+]\s+/.test(trimmed)) {
        const items: { idx: number; text: string; task?: boolean }[] = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          const itemTrimmed = lines[i].trim().replace(/^[-*+]\s+/, '');
          const taskMatch = /^\[( |x|X)\]\s+(.*)$/.exec(itemTrimmed);
          if (taskMatch) {
            items.push({
              idx: i,
              task: taskMatch[1].toLowerCase() === 'x',
              text: taskMatch[2],
            });
          } else {
            items.push({ idx: i, text: itemTrimmed });
          }
          i += 1;
        }
        elements.push(
          <ul key={`ul-${i}`} className="my-2.5 space-y-1.5 text-[13px] text-stone-300">
            {items.map((item) =>
              item.task !== undefined ? (
                <li key={item.idx} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCheckbox?.(item.idx)}
                    aria-label="Toggle task checkbox"
                    className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      item.task
                        ? 'bg-[#007acc] border-[#007acc] text-white'
                        : 'bg-[#1e1e1e] border-[#555555] hover:border-stone-300'
                    }`}
                  >
                    {item.task && <Check className="w-2.5 h-2.5" />}
                  </button>
                  <span className={item.task ? 'line-through text-stone-500' : ''}>
                    {renderInlineMarkdown(item.text)}
                  </span>
                </li>
              ) : (
                <li key={item.idx} className="flex items-start gap-2 pl-1">
                  <span className="text-[#d4a373] select-none">•</span>
                  <span className="leading-relaxed">{renderInlineMarkdown(item.text)}</span>
                </li>
              ),
            )}
          </ul>,
        );
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items: { num: string; text: string; idx: number }[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          const m = /^(\d+)\.\s+(.*)$/.exec(lines[i].trim());
          if (m) items.push({ num: m[1], text: m[2], idx: i });
          i += 1;
        }
        elements.push(
          <ol key={`ol-${i}`} className="my-2.5 space-y-1.5 text-[13px] text-stone-300">
            {items.map((item) => (
              <li key={item.idx} className="flex items-start gap-2 pl-1">
                <span className="font-mono-tabular text-xs text-stone-400 mt-0.5 shrink-0">
                  {item.num}.
                </span>
                <span className="leading-relaxed">{renderInlineMarkdown(item.text)}</span>
              </li>
            ))}
          </ol>,
        );
        continue;
      }

      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s+|```|>|[-*+]\s+|\d+\.\s+|---|\*\*\*|\|)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      elements.push(
        <p key={`p-${i}`} className="my-2 text-[13px] leading-6 text-stone-300">
          {renderInlineMarkdown(paraLines.join(' '))}
        </p>,
      );
    }

    return elements;
  }, [content, onToggleCheckbox]);

  return <div className="p-6 max-w-none">{blocks}</div>;
}

function getLanguageExtension(lang: WorkspaceFile['language']): Extension {
  if (lang === 'markdown') return markdown({ base: markdownLanguage });
  if (lang === 'json') return json();
  return javascript({ typescript: true, jsx: true });
}

interface CodeMirrorCanvasProps {
  fileId: string;
  value: string;
  language: WorkspaceFile['language'];
  wordWrap: boolean;
  fontSize: number;
  tabSize: number;
  showLineNumbers: boolean;
  onChange: (val: string) => void;
  onCursorUpdate: (metrics: { line: number; col: number; selected: number }) => void;
  onSaveShortcut: () => void;
  onOpenCommandPalette: () => void;
  onKeystrokeFeedback: (key: string) => void;
  viewRef: React.MutableRefObject<EditorView | null>;
}

function CodeMirrorCanvas({
  fileId,
  value,
  language,
  wordWrap,
  fontSize,
  tabSize,
  showLineNumbers,
  onChange,
  onCursorUpdate,
  onSaveShortcut,
  onOpenCommandPalette,
  onKeystrokeFeedback,
  viewRef,
}: CodeMirrorCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const langComp = useRef(new Compartment());
  const wrapComp = useRef(new Compartment());
  const themeComp = useRef(new Compartment());
  const tabComp = useRef(new Compartment());
  const gutterComp = useRef(new Compartment());

  const callbacksRef = useRef({
    onChange,
    onCursorUpdate,
    onSaveShortcut,
    onOpenCommandPalette,
    onKeystrokeFeedback,
  });
  callbacksRef.current = {
    onChange,
    onCursorUpdate,
    onSaveShortcut,
    onOpenCommandPalette,
    onKeystrokeFeedback,
  };

  const buildTheme = (sizePx: number) =>
    EditorView.theme({
      '&': {
        height: '100%',
        fontSize: `${sizePx}px`,
        backgroundColor: '#1e1e1e',
      },
      '.cm-scroller': {
        overflow: 'auto',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        lineHeight: '1.6',
      },
      '.cm-gutters': {
        backgroundColor: '#1e1e1e',
        color: '#6e7681',
        borderRight: '1px solid #2b2b2b',
      },
      '.cm-activeLineGutter': {
        backgroundColor: '#2a2d2e',
        color: '#e5e5e5',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
      },
      '.cm-panels': {
        backgroundColor: '#252526',
        color: '#cccccc',
        borderBottom: '1px solid #3c3c3c',
      },
      '.cm-searchMatch': {
        backgroundColor: 'rgba(234, 92, 0, 0.35)',
        outline: '1px solid #d4a373',
      },
      '.cm-searchMatch.cm-searchMatch-selected': {
        backgroundColor: 'rgba(0, 122, 204, 0.45)',
      },
    });

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        gutterComp.current.of(
          showLineNumbers
            ? [lineNumbers(), highlightActiveLineGutter(), foldGutter()]
            : [foldGutter()],
        ),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        EditorState.allowMultipleSelections.of(true),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        search({ top: true }),
        oneDark,
        themeComp.current.of(buildTheme(fontSize)),
        langComp.current.of(getLanguageExtension(language)),
        wrapComp.current.of(wordWrap ? EditorView.lineWrapping : []),
        tabComp.current.of(EditorState.tabSize.of(tabSize)),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          indentWithTab,
          {
            key: 'Mod-s',
            run: () => {
              callbacksRef.current.onSaveShortcut();
              return true;
            },
          },
          {
            key: 'Mod-Shift-p',
            run: () => {
              callbacksRef.current.onOpenCommandPalette();
              return true;
            },
          },
          {
            key: 'F1',
            run: () => {
              callbacksRef.current.onOpenCommandPalette();
              return true;
            },
          },
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            callbacksRef.current.onChange(update.state.doc.toString());
          }
          if (update.selectionSet || update.docChanged) {
            const head = update.state.selection.main.head;
            const lineInfo = update.state.doc.lineAt(head);
            const selLen = Math.abs(
              update.state.selection.main.to - update.state.selection.main.from,
            );
            callbacksRef.current.onCursorUpdate({
              line: lineInfo.number,
              col: head - lineInfo.from + 1,
              selected: selLen,
            });
          }
        }),
        EditorView.domEventHandlers({
          keydown: (ev) => {
            if (ev.key.length === 1) {
              callbacksRef.current.onKeystrokeFeedback(ev.key.toUpperCase());
            } else if (ev.key === 'Enter') {
              callbacksRef.current.onKeystrokeFeedback('ENTER');
            }
            return false;
          },
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Recreate editor cleanly when switching fileId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileId]);

  // Sync external updates (e.g. checkbox toggles, snippet insertion, formatting, reset)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value, viewRef]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        langComp.current.reconfigure(getLanguageExtension(language)),
        wrapComp.current.reconfigure(wordWrap ? EditorView.lineWrapping : []),
        themeComp.current.reconfigure(buildTheme(fontSize)),
        tabComp.current.reconfigure(EditorState.tabSize.of(tabSize)),
        gutterComp.current.reconfigure(
          showLineNumbers
            ? [lineNumbers(), highlightActiveLineGutter(), foldGutter()]
            : [foldGutter()],
        ),
      ],
    });
  }, [language, wordWrap, fontSize, tabSize, showLineNumbers, viewRef]);

  return <div ref={hostRef} className="w-full h-full overflow-hidden" />;
}

export interface VSCodeWorkbenchProps {
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onClose?: () => void;
  showWindowChrome?: boolean;
}

export function VSCodeWorkbench({
  isFullscreen = false,
  onToggleFullscreen,
  onClose,
  showWindowChrome = false,
}: VSCodeWorkbenchProps) {
  const terminalLines = useStudioStore((s) => s.terminalLines);
  const appendTerminalCommand = useStudioStore((s) => s.appendTerminalCommand);
  const triggerKeyPress = useStudioStore((s) => s.triggerKeyPress);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);

  const [files, setFiles] = useState<WorkspaceFile[]>(() => loadInitialFiles());
  const [openTabIds, setOpenTabIds] = useState<string[]>([
    'readme-md',
    'mintbank-ledger-ts',
    'projects-md',
    'architecture-md',
    'about-ts',
  ]);
  const [activeFileId, setActiveFileId] = useState<string>('readme-md');
  const [activityPanel, setActivityPanel] = useState<ActivityPanel>('explorer');
  const [sidebarVisible, setSidebarVisible] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [terminalOpen, setTerminalOpen] = useState<boolean>(true);
  const [bottomTab, setBottomTab] = useState<BottomTab>('terminal');
  const [outputLines, setOutputLines] = useState<string[]>([
    'VS Code Snippet Runner ready. Click "Run" on any snippet or config file to inspect output.',
  ]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cmdInput, setCmdInput] = useState<string>('');
  const [cursorMetrics, setCursorMetrics] = useState({ line: 1, col: 1, selected: 0 });
  const [copiedFile, setCopiedFile] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [creatingFile, setCreatingFile] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('');

  // VS Code Editor Preferences
  const [wordWrap, setWordWrap] = useState<boolean>(false);
  const [minimapEnabled, setMinimapEnabled] = useState<boolean>(true);
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [fontSize, setFontSize] = useState<number>(13);
  const [tabSize, setTabSize] = useState<number>(2);

  // Command Palette
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [paletteQuery, setPaletteQuery] = useState<string>('');

  const editorViewRef = useRef<EditorView | null>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveFilesToStorage(files);
  }, [files]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines, terminalOpen, bottomTab]);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) ?? files[0],
    [files, activeFileId],
  );

  const effectiveViewMode: ViewMode =
    activeFile.language === 'markdown' ? viewMode : 'code';

  const openFile = useCallback((id: string) => {
    setActiveFileId(id);
    setOpenTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setCursorMetrics({ line: 1, col: 1, selected: 0 });
  }, []);

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenTabIds((prev) => {
      const next = prev.filter((t) => t !== id);
      if (activeFileId === id) {
        const fallback = next[next.length - 1] ?? files[0]?.id;
        if (fallback) setActiveFileId(fallback);
      }
      return next;
    });
  };

  const updateActiveContent = useCallback(
    (nextContent: string) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === activeFile.id ? { ...f, content: nextContent } : f)),
      );
    },
    [activeFile.id],
  );

  const isFileModified = (file: WorkspaceFile) => {
    if (file.custom) return true;
    const orig = INITIAL_WORKSPACE_FILES.find((o) => o.id === file.id);
    return Boolean(orig && orig.content !== file.content);
  };

  const resetActiveFile = () => {
    const orig = INITIAL_WORKSPACE_FILES.find((o) => o.id === activeFile.id);
    if (!orig) return;
    updateActiveContent(orig.content);
    studioAudio.playSwitchClick(soundEnabled, true);
  };

  const handleSaveSnapshot = useCallback(() => {
    saveFilesToStorage(files);
    setSavedNotice(true);
    studioAudio.playSwitchClick(soundEnabled, true);
    window.setTimeout(() => setSavedNotice(false), 1400);
  }, [files, soundEnabled]);

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newFileName.trim().replace(/[^a-zA-Z0-9._-]/g, '-');
    if (!cleaned) return;
    const hasExt = /\.(md|ts|tsx|js|json)$/i.test(cleaned);
    const finalName = hasExt ? cleaned : `${cleaned}.md`;
    const language: WorkspaceFile['language'] = finalName.endsWith('.json')
      ? 'json'
      : finalName.endsWith('.ts') || finalName.endsWith('.tsx') || finalName.endsWith('.js')
        ? 'typescript'
        : 'markdown';
    const id = `custom-${Date.now()}`;
    const starter =
      language === 'markdown'
        ? `# ${finalName.replace(/\.md$/, '')}\n\nStart writing Markdown here...\n`
        : language === 'json'
          ? '{\n  "name": "niero-module",\n  "status": "ready"\n}\n'
          : `export function handler() {\n  return { ok: true, file: '${finalName}' };\n}\n`;

    const created: WorkspaceFile = {
      id,
      name: finalName,
      path: `notes/${finalName}`,
      group: language === 'markdown' ? 'docs' : 'snippets',
      language,
      content: starter,
      custom: true,
    };
    setFiles((prev) => [...prev, created]);
    setOpenTabIds((prev) => [...prev, id]);
    setActiveFileId(id);
    setNewFileName('');
    setCreatingFile(false);
    if (language === 'markdown') setViewMode('split');
    studioAudio.playSwitchClick(soundEnabled, true);
  };

  const deleteCustomFile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setOpenTabIds((prev) => {
      const next = prev.filter((t) => t !== id);
      if (activeFileId === id) {
        setActiveFileId(next[0] ?? 'readme-md');
      }
      return next;
    });
  };

  const applySnippetOrWrap = useCallback(
    (prefix: string, suffix = '', fallbackText = '') => {
      const view = editorViewRef.current;
      if (!view) return;
      const sel = view.state.selection.main;
      const selected = view.state.sliceDoc(sel.from, sel.to) || fallbackText;
      const insert = `${prefix}${selected}${suffix}`;
      view.dispatch({
        changes: { from: sel.from, to: sel.to, insert },
        selection: {
          anchor: sel.from + prefix.length,
          head: sel.from + prefix.length + selected.length,
        },
      });
      view.focus();
    },
    [],
  );

  const insertSnippetAtCursor = useCallback((snippet: CodeSnippetPreset) => {
    const view = editorViewRef.current;
    if (!view) return;
    const sel = view.state.selection.main;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: `\n${snippet.code}\n` },
    });
    view.focus();
    studioAudio.playSwitchClick(soundEnabled, true);
  }, [soundEnabled]);

  const openSnippetAsTab = useCallback(
    (snippet: CodeSnippetPreset) => {
      const existing = files.find((f) => f.name === snippet.fileName);
      if (existing) {
        openFile(existing.id);
        return;
      }
      const id = `snippet-${snippet.id}`;
      const created: WorkspaceFile = {
        id,
        name: snippet.fileName,
        path: `snippets/${snippet.fileName}`,
        group: 'snippets',
        language: snippet.language,
        content: snippet.code,
        custom: true,
      };
      setFiles((prev) => [...prev, created]);
      setOpenTabIds((prev) => [...prev, id]);
      setActiveFileId(id);
      studioAudio.playSwitchClick(soundEnabled, true);
    },
    [files, openFile, soundEnabled],
  );

  const handleToggleCheckbox = useCallback(
    (lineIdx: number) => {
      const lines = activeFile.content.split('\n');
      const target = lines[lineIdx];
      if (!target) return;
      if (/-\s+\[ \]/.test(target)) {
        lines[lineIdx] = target.replace(/-\s+\[ \]/, '- [x]');
      } else if (/-\s+\[[xX]\]/.test(target)) {
        lines[lineIdx] = target.replace(/-\s+\[[xX]\]/, '- [ ]');
      }
      updateActiveContent(lines.join('\n'));
      studioAudio.playSwitchClick(soundEnabled, true);
    },
    [activeFile.content, soundEnabled, updateActiveContent],
  );

  const formatActiveDocument = useCallback(() => {
    if (activeFile.language === 'json') {
      try {
        const formatted = JSON.stringify(JSON.parse(activeFile.content), null, 2);
        updateActiveContent(formatted);
        setOutputLines((prev) => [
          ...prev,
          `[Format] Pretty-printed ${activeFile.name} (${formatted.split('\n').length} lines).`,
        ]);
      } catch (err) {
        setBottomTab('problems');
        setTerminalOpen(true);
        setOutputLines((prev) => [
          ...prev,
          `[Format Error] ${activeFile.name}: ${err instanceof Error ? err.message : 'Invalid JSON'}`,
        ]);
      }
    } else {
      const cleaned = activeFile.content
        .replace(/[ \t]+$/gm, '')
        .replace(/\n{3,}/g, '\n\n');
      updateActiveContent(cleaned);
      setOutputLines((prev) => [
        ...prev,
        `[Format] Trimmed trailing whitespace & normalized spacing in ${activeFile.name}.`,
      ]);
    }
    studioAudio.playSwitchClick(soundEnabled, true);
  }, [activeFile.content, activeFile.language, activeFile.name, soundEnabled, updateActiveContent]);

  const runActiveSnippet = useCallback(() => {
    setTerminalOpen(true);
    setBottomTab('output');
    const linesCount = activeFile.content.split('\n').length;
    if (activeFile.language === 'json') {
      try {
        const parsed = JSON.parse(activeFile.content);
        const count = Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed).length} keys`;
        setOutputLines((prev) => [
          ...prev,
          `[JSON Check] ${activeFile.name} valid JSON (${count}, ${linesCount} lines).`,
        ]);
      } catch (err) {
        setOutputLines((prev) => [
          ...prev,
          `[JSON Error] ${activeFile.name}: ${err instanceof Error ? err.message : 'Syntax error'}`,
        ]);
      }
    } else if (activeFile.language === 'markdown') {
      const headings = activeFile.content.match(/^#{1,3}\s+.+$/gm)?.length ?? 0;
      const links = activeFile.content.match(/\[[^\]]+\]\([^)]+\)/g)?.length ?? 0;
      const words = activeFile.content.trim() ? activeFile.content.trim().split(/\s+/).length : 0;
      setOutputLines((prev) => [
        ...prev,
        `[Markdown Lint] ${activeFile.name}: ${words} words, ${headings} headings, ${links} links, ${linesCount} lines.`,
      ]);
    } else {
      const exportsFound = Array.from(
        activeFile.content.matchAll(/export\s+(?:async\s+)?(?:function|const|interface|type)\s+(\w+)/g),
      ).map((m) => m[1]);
      setOutputLines((prev) => [
        ...prev,
        `[TypeScript Inspector] ${activeFile.name} (${linesCount} lines) — Exported symbols: ${
          exportsFound.length > 0 ? exportsFound.join(', ') : 'none'
        }.`,
      ]);
    }
    studioAudio.playSwitchClick(soundEnabled, true);
  }, [activeFile, soundEnabled]);

  const jumpToLine = useCallback((lineNum: number) => {
    const view = editorViewRef.current;
    if (!view) return;
    const bounded = Math.max(1, Math.min(view.state.doc.lines, lineNum));
    const lineObj = view.state.doc.line(bounded);
    view.dispatch({
      selection: { anchor: lineObj.from },
      effects: EditorView.scrollIntoView(lineObj.from, { y: 'center' }),
    });
    view.focus();
  }, []);

  const handleCopyFile = () => {
    navigator.clipboard?.writeText(activeFile.content).catch(() => {});
    setCopiedFile(true);
    window.setTimeout(() => setCopiedFile(false), 1600);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRunCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    if (cmdInput.trim().toLowerCase() === 'run') {
      runActiveSnippet();
      setCmdInput('');
      return;
    }
    appendTerminalCommand(cmdInput);
    studioAudio.playKeyClick(soundEnabled, 3);
    setCmdInput('');
  };

  const lines = useMemo(() => activeFile.content.replace(/\r\n/g, '\n').split('\n'), [activeFile.content]);

  const problems = useMemo(() => {
    const list: { severity: 'error' | 'warning'; message: string; line: number }[] = [];
    if (activeFile.language === 'json') {
      try {
        JSON.parse(activeFile.content);
      } catch (err) {
        list.push({
          severity: 'error',
          message: err instanceof Error ? err.message : 'Invalid JSON syntax',
          line: 1,
        });
      }
    } else if (activeFile.language === 'markdown') {
      lines.forEach((ln, idx) => {
        if (/^#{1,6}\s*$/.test(ln.trim())) {
          list.push({
            severity: 'warning',
            message: 'Empty Markdown heading',
            line: idx + 1,
          });
        }
      });
    }
    return list;
  }, [activeFile.content, activeFile.language, lines]);

  const outlineSymbols = useMemo(() => {
    const results: { level: number; text: string; line: number }[] = [];
    if (activeFile.language === 'markdown') {
      let inFence = false;
      lines.forEach((line, idx) => {
        if (line.trimStart().startsWith('```')) {
          inFence = !inFence;
          return;
        }
        if (inFence) return;
        const m = /^(#{1,3})\s+(.*)$/.exec(line.trim());
        if (m) results.push({ level: m[1].length, text: m[2], line: idx + 1 });
      });
    } else if (activeFile.language === 'typescript') {
      lines.forEach((line, idx) => {
        const m = /^(?:export\s+(?:async\s+)?)?(function|const|interface|type)\s+(\w+)/.exec(
          line.trim(),
        );
        if (m) results.push({ level: 1, text: `${m[1]} ${m[2]}`, line: idx + 1 });
      });
    }
    return results;
  }, [lines, activeFile.language]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: { fileId: string; fileName: string; line: number; preview: string }[] = [];
    for (const file of files) {
      const fLines = file.content.split('\n');
      fLines.forEach((ln, idx) => {
        if (ln.toLowerCase().includes(q)) {
          matches.push({
            fileId: file.id,
            fileName: file.name,
            line: idx + 1,
            preview: ln.trim(),
          });
        }
      });
    }
    return matches.slice(0, 40);
  }, [files, searchQuery]);

  const wordCount = useMemo(() => {
    const trimmed = activeFile.content.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [activeFile.content]);

  const paletteItems = useMemo(() => {
    const actions: { id: string; label: string; shortcut?: string; run: () => void }[] = [
      ...(onToggleFullscreen
        ? [
            {
              id: 'fullscreen',
              label: isFullscreen ? 'View: Exit Fullscreen' : 'View: Enter Fullscreen',
              shortcut: 'F11',
              run: onToggleFullscreen,
            },
          ]
        : []),
      {
        id: 'find',
        label: 'Editor: Find & Replace',
        shortcut: 'Ctrl+F',
        run: () => {
          if (editorViewRef.current) openSearchPanel(editorViewRef.current);
        },
      },
      {
        id: 'goto',
        label: 'Editor: Go to Line',
        shortcut: 'Ctrl+G',
        run: () => {
          if (editorViewRef.current) gotoLine(editorViewRef.current);
        },
      },
      {
        id: 'format',
        label: 'Editor: Format Document',
        shortcut: 'Shift+Alt+F',
        run: formatActiveDocument,
      },
      {
        id: 'run',
        label: 'Run: Inspect / Execute Active File',
        run: runActiveSnippet,
      },
      {
        id: 'wrap',
        label: `View: ${wordWrap ? 'Disable' : 'Enable'} Word Wrap`,
        shortcut: 'Alt+Z',
        run: () => setWordWrap((w) => !w),
      },
      {
        id: 'minimap',
        label: `View: ${minimapEnabled ? 'Hide' : 'Show'} Minimap`,
        run: () => setMinimapEnabled((m) => !m),
      },
      {
        id: 'terminal',
        label: `View: ${terminalOpen ? 'Hide' : 'Show'} Bottom Panel`,
        run: () => setTerminalOpen((t) => !t),
      },
      {
        id: 'fold-all',
        label: 'Editor: Fold All Regions',
        run: () => {
          if (editorViewRef.current) foldAll(editorViewRef.current);
        },
      },
      {
        id: 'unfold-all',
        label: 'Editor: Unfold All Regions',
        run: () => {
          if (editorViewRef.current) unfoldAll(editorViewRef.current);
        },
      },
      {
        id: 'split-preview',
        label: 'Markdown: Split Preview Mode',
        run: () => setViewMode('split'),
      },
      ...files.map((f) => ({
        id: `open-${f.id}`,
        label: `File: Open ${f.path}`,
        run: () => openFile(f.id),
      })),
    ];

    const q = paletteQuery.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [
    files,
    formatActiveDocument,
    isFullscreen,
    minimapEnabled,
    onToggleFullscreen,
    openFile,
    paletteQuery,
    runActiveSnippet,
    terminalOpen,
    wordWrap,
  ]);

  return (
    <div className="relative flex-1 min-w-0 min-h-0 flex flex-col bg-[#1e1e1e] text-[#cccccc]">
      {/* VS Code Window / Command Bar */}
      {showWindowChrome && (
        <div className="h-10 shrink-0 px-3.5 bg-[#323233] border-b border-[#252526] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Code2 className="w-4 h-4 text-[#007acc] shrink-0" />
            <span className="text-xs font-medium text-stone-200 truncate">
              Visual Studio Code — Niero&apos;s Space
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-md bg-[#252526] border border-[#3c3c3c] hover:border-[#007acc] text-xs text-stone-300 w-72 md:w-96 justify-between transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <span className="truncate">Search files &amp; commands...</span>
            </span>
            <span className="text-[10px] font-mono-tabular text-stone-400 shrink-0">
              Ctrl+Shift+P
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-white/10 hover:bg-white/20 text-stone-100 transition-colors whitespace-nowrap"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Windowed</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Fullscreen</span>
                  </>
                )}
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Code Editor"
                className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-[#d4a373] text-stone-950 hover:bg-[#dfb589] transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back to Desk</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Command Palette Modal */}
      {paletteOpen && (
        <div
          className="absolute inset-x-0 top-12 z-50 flex justify-center px-4"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-lg bg-[#252526] border border-[#454545] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2 px-3 py-2 border-b border-[#3c3c3c]">
              <Command className="w-3.5 h-3.5 text-[#007acc]" />
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setPaletteOpen(false);
                  if (e.key === 'Enter' && paletteItems[0]) {
                    paletteItems[0].run();
                    setPaletteOpen(false);
                    setPaletteQuery('');
                  }
                }}
                placeholder="Type a VS Code command or filename..."
                className="flex-1 bg-transparent text-xs text-white placeholder-stone-400 focus:outline-none"
              />
              <button
                onClick={() => setPaletteOpen(false)}
                className="text-stone-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto studio-scroll py-1">
              {paletteItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    item.run();
                    setPaletteOpen(false);
                    setPaletteQuery('');
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-stone-200 hover:bg-[#04395e] flex items-center justify-between gap-3"
                >
                  <span className="truncate">{item.label}</span>
                  {item.shortcut && (
                    <span className="font-mono-tabular text-[10px] text-stone-400 shrink-0">
                      {item.shortcut}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Workbench Area */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* VS Code Left Activity Bar */}
        <div className="w-11 shrink-0 bg-[#333333] border-r border-[#252526] flex flex-col items-center py-2 gap-1.5">
          {(
            [
              { id: 'explorer', label: 'Explorer', icon: Files },
              { id: 'search', label: 'Search Workspace', icon: Search },
              { id: 'snippets', label: 'Project Snippets', icon: Braces },
              { id: 'outline', label: 'Document Outline', icon: ListTree },
              { id: 'settings', label: 'Editor Settings', icon: Settings2 },
            ] as { id: ActivityPanel; label: string; icon: typeof Files }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = sidebarVisible && activityPanel === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (sidebarVisible && activityPanel === item.id) {
                    setSidebarVisible(false);
                  } else {
                    setActivityPanel(item.id);
                    setSidebarVisible(true);
                  }
                }}
                title={item.label}
                aria-label={item.label}
                className={`w-9 h-9 rounded flex items-center justify-center transition-colors ${
                  active ? 'bg-[#1e1e1e] text-white' : 'text-[#858585] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}

          <div className="mt-auto pt-2 border-t border-white/10 flex flex-col items-center gap-1">
            <button
              onClick={() => setPaletteOpen(true)}
              title="Command Palette (Ctrl+Shift+P)"
              aria-label="Command Palette"
              className="w-9 h-9 rounded flex items-center justify-center text-[#858585] hover:text-white transition-colors"
            >
              <Command className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTerminalOpen(!terminalOpen)}
              title="Toggle Integrated Panel"
              aria-label="Toggle Integrated Panel"
              className={`w-9 h-9 rounded flex items-center justify-center transition-colors ${
                terminalOpen ? 'bg-[#1e1e1e] text-[#d4a373]' : 'text-[#858585] hover:text-white'
              }`}
            >
              <TerminalIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Side Panel */}
        {sidebarVisible && (
          <aside className="w-60 shrink-0 bg-[#252526] border-r border-[#1a1a1a] hidden sm:flex flex-col min-h-0">
            {activityPanel === 'explorer' && (
              <>
                <div className="px-3 py-2 text-[11px] font-medium tracking-wide text-[#bbbbbb] border-b border-[#1e1e1e] flex items-center justify-between">
                  <span className="flex items-center gap-1.5 truncate">
                    <FolderOpen className="w-3.5 h-3.5 text-[#d4a373]" />
                    <span>NIERO-PORTFOLIO</span>
                  </span>
                  <button
                    onClick={() => setCreatingFile(!creatingFile)}
                    title="New File (.md / .ts / .json)"
                    aria-label="New File"
                    className="p-1 rounded hover:bg-white/10 text-stone-300 hover:text-white"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {creatingFile && (
                  <form onSubmit={handleCreateFile} className="p-2 border-b border-[#1e1e1e] flex gap-1">
                    <input
                      type="text"
                      autoFocus
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="notes.md or api.ts"
                      className="flex-1 min-w-0 px-2 py-1 text-xs bg-[#1e1e1e] border border-[#007acc] rounded text-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2 py-1 text-[11px] bg-[#007acc] text-white rounded hover:bg-[#1088d8]"
                    >
                      Add
                    </button>
                  </form>
                )}

                <div className="flex-1 overflow-y-auto studio-scroll py-1.5 space-y-3">
                  {(
                    [
                      { key: 'docs', label: 'Markdown Docs' },
                      { key: 'snippets', label: 'Code Snippets' },
                      { key: 'config', label: 'Portfolio Config' },
                    ] as const
                  ).map((section) => {
                    const groupFiles = files.filter((f) => f.group === section.key);
                    if (groupFiles.length === 0) return null;
                    return (
                      <div key={section.key}>
                        <div className="px-3 py-1 text-[10px] font-semibold tracking-wider text-[#8c8c8c]">
                          {section.label}
                        </div>
                        <div className="space-y-0.5">
                          {groupFiles.map((file) => {
                            const active = file.id === activeFile.id;
                            const modified = isFileModified(file);
                            return (
                              <div
                                key={file.id}
                                onClick={() => openFile(file.id)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') openFile(file.id);
                                }}
                                className={`group flex items-center justify-between px-3 py-1.5 text-xs font-mono-tabular cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#37373d] text-white'
                                    : 'text-[#cccccc] hover:bg-[#2a2d2e]'
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  {file.language === 'markdown' ? (
                                    <FileText className="w-3.5 h-3.5 shrink-0 text-[#519aba]" />
                                  ) : (
                                    <FileCode2 className="w-3.5 h-3.5 shrink-0 text-[#d4a373]" />
                                  )}
                                  <span className="truncate">{file.name}</span>
                                </span>
                                <span className="flex items-center gap-1 shrink-0">
                                  {modified && (
                                    <span className="text-[10px] text-[#d4a373]" title="Modified">
                                      M
                                    </span>
                                  )}
                                  {file.custom && (
                                    <button
                                      onClick={(e) => deleteCustomFile(file.id, e)}
                                      title="Delete custom file"
                                      className="opacity-0 group-hover:opacity-100 p-0.5 text-stone-400 hover:text-red-400"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activityPanel === 'search' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="p-2.5 border-b border-[#1e1e1e] space-y-2">
                  <div className="text-[11px] font-medium text-[#bbbbbb]">Search Workspace</div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find text across all files..."
                    className="w-full px-2.5 py-1.5 rounded bg-[#1e1e1e] border border-[#3c3c3c] text-xs text-white placeholder-[#858585] focus:outline-none focus:border-[#007acc]"
                  />
                </div>
                <div className="flex-1 overflow-y-auto studio-scroll p-2 space-y-1">
                  {!searchQuery.trim() ? (
                    <div className="text-[11px] text-[#858585] p-2">
                      Search across Markdown docs, TypeScript snippets, and portfolio config.
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="text-[11px] text-[#858585] p-2">No matches found.</div>
                  ) : (
                    searchResults.map((m, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          openFile(m.fileId);
                          window.setTimeout(() => jumpToLine(m.line), 40);
                        }}
                        className="w-full text-left p-1.5 rounded hover:bg-[#2a2d2e] transition-colors space-y-0.5"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#d4a373]">
                          <span>{m.fileName}</span>
                          <span className="text-[#858585]">Ln {m.line}</span>
                        </div>
                        <div className="text-[11px] text-stone-300 truncate">{m.preview}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {activityPanel === 'snippets' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="px-3 py-2 text-[11px] font-medium text-[#bbbbbb] border-b border-[#1e1e1e]">
                  Production Code Snippets
                </div>
                <div className="flex-1 overflow-y-auto studio-scroll p-2.5 space-y-2.5">
                  {CODE_SNIPPETS.map((snip) => (
                    <div
                      key={snip.id}
                      className="rounded-md bg-[#1e1e1e] border border-[#333333] p-2.5 space-y-1.5"
                    >
                      <div className="text-xs font-medium text-stone-100">{snip.title}</div>
                      <div className="text-[11px] text-stone-400 leading-snug">
                        {snip.subtitle}
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          onClick={() => openSnippetAsTab(snip)}
                          className="flex-1 px-2 py-1 rounded text-[11px] font-medium bg-[#007acc] text-white hover:bg-[#1488d8] transition-colors"
                        >
                          Open Tab
                        </button>
                        <button
                          onClick={() => insertSnippetAtCursor(snip)}
                          className="px-2 py-1 rounded text-[11px] bg-[#2d2d30] hover:bg-[#3e3e42] text-stone-200 transition-colors"
                        >
                          Insert
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activityPanel === 'outline' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="px-3 py-2 text-[11px] font-medium text-[#bbbbbb] border-b border-[#1e1e1e]">
                  Outline · {activeFile.name}
                </div>
                <div className="flex-1 overflow-y-auto studio-scroll p-2 space-y-1">
                  {outlineSymbols.length === 0 ? (
                    <div className="text-[11px] text-[#858585] p-2">
                      No Markdown headings or exported symbols found in this file.
                    </div>
                  ) : (
                    outlineSymbols.map((sym, idx) => (
                      <button
                        key={idx}
                        onClick={() => jumpToLine(sym.line)}
                        style={{ paddingLeft: `${(sym.level - 1) * 10 + 8}px` }}
                        className="w-full text-left py-1 pr-2 rounded text-xs text-stone-300 hover:bg-[#2a2d2e] hover:text-white truncate flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{sym.text}</span>
                        <span className="text-[10px] font-mono-tabular text-[#858585] shrink-0">
                          {sym.line}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {activityPanel === 'settings' && (
              <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-3 text-xs">
                <div className="text-[11px] font-medium text-[#bbbbbb] border-b border-[#1e1e1e] pb-2">
                  VS Code Editor Preferences
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-stone-300">
                    <span>Font Size</span>
                    <span className="font-mono-tabular">{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={11}
                    max={20}
                    step={1}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-[#007acc]"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-stone-300">Tab Size</span>
                  <div className="flex gap-1">
                    {[2, 4].map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setTabSize(sz)}
                        className={`px-2 py-0.5 rounded font-mono-tabular ${
                          tabSize === sz
                            ? 'bg-[#007acc] text-white'
                            : 'bg-[#1e1e1e] text-stone-300 border border-[#3c3c3c]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {[
                  { label: 'Word Wrap (Alt+Z)', checked: wordWrap, toggle: () => setWordWrap((v) => !v) },
                  { label: 'Minimap', checked: minimapEnabled, toggle: () => setMinimapEnabled((v) => !v) },
                  { label: 'Line Numbers', checked: showLineNumbers, toggle: () => setShowLineNumbers((v) => !v) },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={opt.toggle}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-[#1e1e1e] border border-[#333333] hover:border-[#007acc]"
                  >
                    <span className="text-stone-200">{opt.label}</span>
                    <span className="text-[11px] font-mono-tabular text-[#d4a373]">
                      {opt.checked ? 'On' : 'Off'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </aside>
        )}

        {/* Right Editor Workbench */}
        <div className="flex-1 min-w-0 flex flex-col min-h-0 bg-[#1e1e1e]">
          {/* Open File Tabs & Editor Actions */}
          <div className="flex items-center justify-between bg-[#252526] border-b border-[#1a1a1a] overflow-x-auto studio-scroll shrink-0">
            <div className="flex items-center">
              {openTabIds
                .map((id) => files.find((f) => f.id === id))
                .filter((f): f is WorkspaceFile => Boolean(f))
                .map((file) => {
                  const active = file.id === activeFile.id;
                  const modified = isFileModified(file);
                  return (
                    <div
                      key={file.id}
                      onClick={() => openFile(file.id)}
                      role="tab"
                      aria-selected={active}
                      className={`group flex items-center gap-2 px-3 py-2 text-xs font-mono-tabular border-r border-[#1e1e1e] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#007acc]'
                          : 'bg-[#2d2d2d] text-[#9d9d9d] hover:text-stone-200'
                      }`}
                    >
                      {file.language === 'markdown' ? (
                        <FileText className="w-3.5 h-3.5 text-[#519aba]" />
                      ) : (
                        <FileCode2 className="w-3.5 h-3.5 text-[#d4a373]" />
                      )}
                      <span>{file.name}</span>
                      {modified && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#d4a373]"
                          title="Modified locally"
                        />
                      )}
                      {openTabIds.length > 1 && (
                        <button
                          onClick={(e) => closeTab(file.id, e)}
                          aria-label={`Close ${file.name}`}
                          className="p-0.5 rounded hover:bg-white/10 text-[#9d9d9d] hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="flex items-center gap-1 px-2.5 py-1 shrink-0">
              {activeFile.language === 'markdown' && (
                <div className="flex items-center p-0.5 rounded bg-[#1e1e1e] border border-[#3c3c3c] mr-1">
                  {(
                    [
                      { id: 'code', label: 'Code', icon: Code },
                      { id: 'split', label: 'Split', icon: Columns2 },
                      { id: 'preview', label: 'Preview', icon: Eye },
                    ] as { id: ViewMode; label: string; icon: typeof Code }[]
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active = effectiveViewMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setViewMode(mode.id)}
                        title={`${mode.label} View`}
                        className={`flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                          active ? 'bg-[#007acc] text-white' : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span className="hidden lg:inline">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                onClick={runActiveSnippet}
                title="Run / Inspect Active File"
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#2d2d30] text-[#4ec9b0] hover:bg-[#3e3e42] transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3 h-3" />
                <span className="hidden md:inline">Run</span>
              </button>

              <button
                onClick={formatActiveDocument}
                title="Format Document"
                className="p-1.5 rounded text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => editorViewRef.current && openSearchPanel(editorViewRef.current)}
                title="Find & Replace (Ctrl+F)"
                className="p-1.5 rounded text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setWordWrap((w) => !w)}
                title={wordWrap ? 'Disable Word Wrap' : 'Enable Word Wrap'}
                className={`p-1.5 rounded transition-colors ${
                  wordWrap ? 'bg-[#007acc]/30 text-white' : 'text-stone-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <WrapText className="w-3.5 h-3.5" />
              </button>

              {isFileModified(activeFile) && !activeFile.custom && (
                <button
                  onClick={resetActiveFile}
                  title="Reset file to original"
                  className="p-1.5 rounded text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={handleCopyFile}
                title="Copy file contents"
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-stone-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedFile ? <Check className="w-3.5 h-3.5 text-[#4ec9b0]" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden md:inline">{copiedFile ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleDownloadFile}
                title={`Download ${activeFile.name}`}
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-stone-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Export</span>
              </button>
            </div>
          </div>

          {/* Breadcrumb & Markdown / Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 bg-[#1e1e1e] border-b border-[#2b2b2b] shrink-0">
            <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#9d9d9d]">
              <span>niero-portfolio</span>
              <span>/</span>
              <span className="text-stone-200">{activeFile.path}</span>
              {savedNotice && <span className="text-[#4ec9b0]">· Saved</span>}
            </div>

            <div className="flex items-center gap-0.5">
              {effectiveViewMode !== 'preview' && (
                <>
                  <button
                    type="button"
                    onClick={() => editorViewRef.current && undo(editorViewRef.current)}
                    title="Undo (Ctrl+Z)"
                    className="p-1.5 rounded text-stone-400 hover:text-white hover:bg-[#2d2d30]"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editorViewRef.current && redo(editorViewRef.current)}
                    title="Redo (Ctrl+Y)"
                    className="p-1.5 rounded text-stone-400 hover:text-white hover:bg-[#2d2d30]"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              {activeFile.language === 'markdown' && effectiveViewMode !== 'preview' && (
                <>
                  <span className="w-px h-3.5 bg-[#333333] mx-1" />
                  {[
                    { icon: Heading2, label: 'Heading', action: () => applySnippetOrWrap('## ', '', 'Section Title') },
                    { icon: Bold, label: 'Bold', action: () => applySnippetOrWrap('**', '**', 'bold text') },
                    { icon: Italic, label: 'Italic', action: () => applySnippetOrWrap('*', '*', 'italic text') },
                    { icon: Code, label: 'Inline Code', action: () => applySnippetOrWrap('`', '`', 'code') },
                    { icon: Link2, label: 'Link', action: () => applySnippetOrWrap('[', '](https://)', 'link text') },
                    { icon: List, label: 'Bullet Item', action: () => applySnippetOrWrap('- ', '', 'List item') },
                    { icon: Quote, label: 'Blockquote', action: () => applySnippetOrWrap('> ', '', 'Quote text') },
                    {
                      icon: Table,
                      label: 'Insert Table',
                      action: () =>
                        applySnippetOrWrap(
                          '\n| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |\n',
                          '',
                          '',
                        ),
                    },
                  ].map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.label}
                        type="button"
                        onClick={tool.action}
                        title={tool.label}
                        aria-label={tool.label}
                        className="p-1.5 rounded text-stone-400 hover:text-white hover:bg-[#2d2d30] transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>

          {/* CodeMirror 6 Editor + Optional Minimap + Split Live Preview */}
          <div className="flex-1 min-h-0 flex overflow-hidden">
            {effectiveViewMode !== 'preview' && (
              <div
                className={`relative flex min-h-0 overflow-hidden bg-[#1e1e1e] ${
                  effectiveViewMode === 'split'
                    ? 'w-1/2 border-r border-[#2b2b2b]'
                    : 'w-full'
                }`}
              >
                <div className="flex-1 min-w-0 min-h-0 overflow-hidden">
                  <CodeMirrorCanvas
                    fileId={activeFile.id}
                    value={activeFile.content}
                    language={activeFile.language}
                    wordWrap={wordWrap}
                    fontSize={fontSize}
                    tabSize={tabSize}
                    showLineNumbers={showLineNumbers}
                    onChange={updateActiveContent}
                    onCursorUpdate={setCursorMetrics}
                    onSaveShortcut={handleSaveSnapshot}
                    onOpenCommandPalette={() => setPaletteOpen(true)}
                    onKeystrokeFeedback={(key) => {
                      triggerKeyPress(key, false);
                      studioAudio.playKeyClick(soundEnabled, key.charCodeAt(0) % 7, 0.45);
                    }}
                    viewRef={editorViewRef}
                  />
                </div>

                {/* Clickable VS Code Minimap Rail */}
                {minimapEnabled && (
                  <div
                    aria-label="Code Minimap"
                    className="w-16 shrink-0 bg-[#1b1b1c] border-l border-[#2b2b2b] overflow-y-auto studio-scroll py-2 px-1.5 hidden lg:block cursor-pointer select-none"
                  >
                    {lines.slice(0, 140).map((ln, idx) => {
                      const lineNum = idx + 1;
                      const isActive = cursorMetrics.line === lineNum;
                      const trimmed = ln.trim();
                      const widthPct = Math.min(100, Math.max(12, Math.round((trimmed.length / 72) * 100)));
                      const barColor = trimmed.startsWith('#')
                        ? 'bg-[#569cd6]'
                        : trimmed.startsWith('export') || trimmed.startsWith('function')
                          ? 'bg-[#c586c0]'
                          : trimmed.length === 0
                            ? 'bg-transparent'
                            : 'bg-stone-500/45';
                      return (
                        <div
                          key={lineNum}
                          onClick={() => jumpToLine(lineNum)}
                          title={`Jump to line ${lineNum}`}
                          className={`py-[1px] px-0.5 rounded-sm ${
                            isActive ? 'bg-[#007acc]/35' : 'hover:bg-white/5'
                          }`}
                        >
                          <div
                            style={{ width: `${trimmed ? widthPct : 0}%` }}
                            className={`h-[2px] rounded-full ${barColor}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {effectiveViewMode !== 'code' && activeFile.language === 'markdown' && (
              <div
                className={`min-h-0 overflow-y-auto studio-scroll bg-[#181818] select-text ${
                  effectiveViewMode === 'split' ? 'w-1/2' : 'w-full'
                }`}
              >
                <div className="px-4 py-1.5 border-b border-[#2b2b2b] bg-[#202021] text-[11px] font-medium text-[#9d9d9d] flex items-center justify-between sticky top-0 z-10">
                  <span>Live Markdown Preview</span>
                  <span className="font-mono-tabular">{wordCount} words</span>
                </div>
                <MarkdownPreview
                  content={activeFile.content}
                  onToggleCheckbox={handleToggleCheckbox}
                />
              </div>
            )}
          </div>

          {/* Integrated Bottom Panel: Terminal / Problems / Output */}
          {terminalOpen && (
            <div className="h-44 shrink-0 border-t border-[#2b2b2b] bg-[#181818] flex flex-col">
              <div className="px-3.5 py-1.5 border-b border-[#2b2b2b] flex items-center justify-between bg-[#1e1e1e]">
                <div className="flex items-center gap-3 text-xs">
                  {(
                    [
                      { id: 'terminal', label: 'Terminal' },
                      { id: 'output', label: 'Output' },
                      {
                        id: 'problems',
                        label: problems.length > 0 ? `Problems (${problems.length})` : 'Problems',
                      },
                    ] as { id: BottomTab; label: string }[]
                  ).map((bt) => (
                    <button
                      key={bt.id}
                      onClick={() => setBottomTab(bt.id)}
                      className={`pb-0.5 border-b transition-colors ${
                        bottomTab === bt.id
                          ? 'border-[#007acc] text-stone-100 font-medium'
                          : 'border-transparent text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {bt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {bottomTab === 'terminal' &&
                    ['help', 'projects', 'skills', 'run', 'clear'].map((quickCmd) => (
                      <button
                        key={quickCmd}
                        onClick={() =>
                          quickCmd === 'run' ? runActiveSnippet() : appendTerminalCommand(quickCmd)
                        }
                        className="px-2 py-0.5 text-[11px] font-mono-tabular rounded bg-[#2d2d30] hover:bg-[#3e3e42] text-stone-200 transition-colors"
                      >
                        {quickCmd}
                      </button>
                    ))}
                  <button
                    onClick={() => setTerminalOpen(false)}
                    aria-label="Hide panel"
                    className="ml-1 p-1 rounded text-stone-400 hover:text-white hover:bg-white/10"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {bottomTab === 'terminal' && (
                <>
                  <div className="flex-1 overflow-y-auto studio-scroll px-4 py-2 font-mono-tabular text-xs space-y-1 text-stone-300 select-text">
                    {terminalLines.map((line, i) => (
                      <div key={i} className="whitespace-pre-wrap break-words">
                        {line}
                      </div>
                    ))}
                    <div ref={terminalEndRef} />
                  </div>
                  <form
                    onSubmit={handleRunCommand}
                    className="px-4 py-1.5 border-t border-[#2b2b2b] flex items-center gap-2 bg-[#141414]"
                  >
                    <span className="text-xs font-mono-tabular text-[#d4a373]">niero@space:~$</span>
                    <input
                      type="text"
                      value={cmdInput}
                      onChange={(e) => setCmdInput(e.target.value)}
                      placeholder='Enter command ("help", "projects", "run", "whoami")...'
                      className="flex-1 bg-transparent text-xs font-mono-tabular text-stone-100 placeholder-stone-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-0.5 text-xs rounded bg-[#007acc] text-white font-medium hover:bg-[#1488d8] transition-colors"
                    >
                      Run
                    </button>
                  </form>
                </>
              )}

              {bottomTab === 'output' && (
                <div className="flex-1 overflow-y-auto studio-scroll px-4 py-2 font-mono-tabular text-xs space-y-1 text-stone-300 select-text">
                  {outputLines.map((line, i) => (
                    <div key={i} className="whitespace-pre-wrap break-words">
                      {line}
                    </div>
                  ))}
                </div>
              )}

              {bottomTab === 'problems' && (
                <div className="flex-1 overflow-y-auto studio-scroll px-4 py-2 font-mono-tabular text-xs space-y-1.5 text-stone-300">
                  {problems.length === 0 ? (
                    <div className="text-stone-400">
                      No problems detected in {activeFile.name}.
                    </div>
                  ) : (
                    problems.map((prob, idx) => (
                      <button
                        key={idx}
                        onClick={() => jumpToLine(prob.line)}
                        className="w-full text-left flex items-center gap-2 p-1.5 rounded hover:bg-white/5"
                      >
                        <AlertCircle
                          className={`w-3.5 h-3.5 shrink-0 ${
                            prob.severity === 'error' ? 'text-red-400' : 'text-amber-400'
                          }`}
                        />
                        <span className="text-stone-200">{prob.message}</span>
                        <span className="ml-auto text-stone-400">Ln {prob.line}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* VS Code Bottom Status Bar */}
      <footer className="h-6 shrink-0 bg-[#007acc] text-white px-3 flex items-center justify-between text-[11px] font-mono-tabular">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex items-center gap-1 whitespace-nowrap">
            <GitBranch className="w-3 h-3" />
            <span>main</span>
          </span>
          <button
            onClick={() => {
              setBottomTab('problems');
              setTerminalOpen(true);
            }}
            className="hover:bg-white/15 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
          >
            {problems.length} {problems.length === 1 ? 'problem' : 'problems'}
          </button>
          <button
            onClick={() => setTerminalOpen(!terminalOpen)}
            className="hover:bg-white/15 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap"
          >
            {terminalOpen ? 'Hide Panel' : 'Show Panel'}
          </button>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span>
            Ln {cursorMetrics.line}, Col {cursorMetrics.col}
            {cursorMetrics.selected > 0 ? ` (${cursorMetrics.selected} selected)` : ''}
          </span>
          <span className="hidden sm:inline">{wordCount} words</span>
          <span className="hidden md:inline">Spaces: {tabSize}</span>
          <span className="hidden md:inline">UTF-8</span>
          <span className="capitalize">{activeFile.language}</span>
        </div>
      </footer>
    </div>
  );
}

export function CodeEditorModal() {
  const activeWorkspace = useStudioStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useStudioStore((s) => s.setActiveWorkspace);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    if (activeWorkspace !== 'code-editor') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        e.preventDefault();
        setIsFullscreen((fs) => !fs);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWorkspace]);

  if (activeWorkspace !== 'code-editor') return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 ${
        isFullscreen ? 'p-0' : 'p-3 md:p-6'
      }`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        className={`flex flex-col overflow-hidden bg-[#1e1e1e] shadow-2xl ${
          isFullscreen
            ? 'w-screen h-screen rounded-none border-0'
            : 'w-full max-w-7xl h-[90vh] rounded-xl border border-white/15'
        }`}
      >
        <VSCodeWorkbench
          showWindowChrome
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen((fs) => !fs)}
          onClose={() => setActiveWorkspace('none')}
        />
      </motion.div>
    </div>
  );
}
