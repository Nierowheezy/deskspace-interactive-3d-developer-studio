import * as THREE from 'three';
import { AgentActivityEvent, TimeOfDay, WeatherType } from '../store/useStudioStore';
import { PORTFOLIO_CONFIG } from '../config/portfolioConfig';

/**
 * Generates seamless procedural wood grain CanvasTexture with SRGBColorSpace.
 */
export function createWoodTexture(
  baseHex: string,
  grainHex: string,
  plankRows = 6,
  anisotropy = 8,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 512 / plankRows;
  for (let row = 0; row < plankRows; row++) {
    const yStart = row * plankHeight;
    // Slight per-plank tonal shift
    ctx.fillStyle = row % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, yStart, 512, plankHeight);

    // Subtle wood grain fibers
    ctx.strokeStyle = grainHex;
    for (let i = 0; i < 42; i++) {
      const y = yStart + (i / 42) * plankHeight;
      ctx.globalAlpha = 0.08 + ((i * 17 + row * 13) % 10) * 0.015;
      ctx.lineWidth = 0.8 + ((i + row) % 3) * 0.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        const wave = Math.sin((x / 512) * Math.PI * 2 + row * 1.3 + i * 0.4) * 2.5;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    // Plank seam
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#1b130d';
    ctx.fillRect(0, yStart, 512, 1.5);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Generates woven Merino wool felt texture for the desk mat and rug.
 */
export function createFeltTexture(baseHex: string, fleckHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2800; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137 + Math.floor(i / 4)) % 256;
    ctx.fillStyle = i % 3 === 0 ? fleckHex : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

/**
 * Generates architectural micro-plaster texture for studio walls.
 */
export function createPlasterTexture(baseHex = '#e6e2da'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.018)' : 'rgba(255,255,255,0.025)';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/**
 * Generates crisp keycap legend CanvasTexture.
 */
export function createKeycapLegendTexture(
  legend: string,
  isAccent = false,
  isDark = false,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isAccent ? '#c4623d' : isDark ? '#252930' : '#dcdad4';
  ctx.fillRect(0, 0, 128, 128);

  // Subtle top concave highlight
  const grad = ctx.createRadialGradient(64, 58, 10, 64, 64, 72);
  grad.addColorStop(0, 'rgba(255,255,255,0.1)');
  grad.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = isAccent ? '#f8f5f0' : isDark ? '#e5e7eb' : '#26292e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = legend.length > 2 ? '600 26px "JetBrains Mono", monospace' : '600 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(legend, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws the live 49" Ultrawide Curved Monitor UI onto a CanvasTexture.
 */
export function drawMainMonitorScreen(
  canvas: HTMLCanvasElement,
  terminalLines: string[],
  lastTypedKey: string,
  timeOfDay: TimeOfDay,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // Deep slate Apple-inspired developer OS background
  ctx.fillStyle = '#111419';
  ctx.fillRect(0, 0, w, h);

  // Top macOS-style menu bar
  ctx.fillStyle = '#181c23';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#252b35';
  ctx.fillRect(0, 33, w, 1);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("NIERO'S SPACE OS", 24, 22);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillText(`workspace/portfolioConfig.ts   ·   ${timeOfDay.toUpperCase()}`, 170, 22);
  ctx.fillText('Click monitor to operate', w - 210, 22);

  // Left Explorer Sidebar
  ctx.fillStyle = '#151920';
  ctx.fillRect(0, 34, 210, h - 34);
  ctx.fillStyle = '#232933';
  ctx.fillRect(209, 34, 1, h - 34);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('EXPLORER', 20, 62);

  const files = [
    'about.ts',
    'projects.json',
    'skills.ts',
    'architecture.md',
    'portfolioConfig.ts',
    'SceneRig.tsx',
  ];
  files.forEach((f, idx) => {
    const y = 92 + idx * 30;
    if (idx === 0) {
      ctx.fillStyle = '#1e2530';
      ctx.fillRect(10, y - 18, 190, 24);
    }
    ctx.fillStyle = idx === 0 ? '#f8fafc' : '#94a3b8';
    ctx.font = '400 13px "JetBrains Mono", monospace';
    ctx.fillText(f, 24, y);
  });

  // Center Code Editor Pane
  const codeX = 236;
  ctx.fillStyle = '#12161c';
  ctx.fillRect(210, 34, 460, h - 34);
  ctx.fillStyle = '#232933';
  ctx.fillRect(670, 34, 1, h - 34);

  const codeLines = [
    { num: '01', text: 'import { PORTFOLIO_CONFIG } from "./config";', color: '#93c5fd' },
    { num: '02', text: '', color: '#94a3b8' },
    { num: '03', text: 'export const studioProfile = {', color: '#e2e8f0' },
    { num: '04', text: `  role: "${PORTFOLIO_CONFIG.profile.role}",`, color: '#cbd5e1' },
    { num: '05', text: '  stack: ["Three.js", "R3F", "Rapier", "Zustand"],', color: '#fbbf24' },
    { num: '06', text: '  interactiveObjects: 14,', color: '#a7f3d0' },
    { num: '07', text: '};', color: '#e2e8f0' },
    { num: '08', text: '', color: '#94a3b8' },
    { num: '09', text: 'export function focusWorkstation() {', color: '#93c5fd' },
    { num: '10', text: '  return PORTFOLIO_CONFIG.projects.map((p) => p.title);', color: '#cbd5e1' },
    { num: '11', text: '}', color: '#e2e8f0' },
  ];

  codeLines.forEach((line, idx) => {
    const y = 74 + idx * 27;
    ctx.fillStyle = '#475569';
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillText(line.num, codeX - 8, y);
    ctx.fillStyle = line.color;
    ctx.font = '400 13px "JetBrains Mono", monospace';
    ctx.fillText(line.text, codeX + 26, y);
  });

  // Bottom Terminal inside code column
  ctx.fillStyle = '#0d1015';
  ctx.fillRect(210, h - 185, 460, 185);
  ctx.fillStyle = '#232933';
  ctx.fillRect(210, h - 185, 460, 1);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('TERMINAL', 228, h - 163);
  if (lastTypedKey) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`KEY: ${lastTypedKey}`, 575, h - 163);
  }

  const recent = terminalLines.slice(-5);
  recent.forEach((line, idx) => {
    ctx.fillStyle = idx === recent.length - 1 ? '#f1f5f9' : '#94a3b8';
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillText(line.slice(0, 54), 228, h - 134 + idx * 24);
  });

  // Right Project Browser Preview Pane
  ctx.fillStyle = '#14181f';
  ctx.fillRect(671, 34, w - 671, h - 34);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('PORTFOLIO BROWSER', 694, 62);

  PORTFOLIO_CONFIG.projects.forEach((proj, idx) => {
    const cardY = 82 + idx * 124;
    ctx.fillStyle = '#1b2029';
    ctx.fillRect(692, cardY, w - 716, 108);
    ctx.strokeStyle = '#2c3442';
    ctx.strokeRect(692, cardY, w - 716, 108);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(proj.title, 708, cardY + 28);

    ctx.fillStyle = '#d4a373';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText(`${proj.category} · ${proj.stack.slice(0, 3).join(' · ')}`, 708, cardY + 50);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 12px "DM Sans", sans-serif';
    ctx.fillText(proj.subtitle, 708, cardY + 76);
  });
}

/**
 * Draws the live 27" Vertical Secondary Monitor CanvasTexture (System telemetry & Agent activity).
 */
export function drawSecondaryMonitorScreen(
  canvas: HTMLCanvasElement,
  agentEvents: AgentActivityEvent[],
  agentModeActive: boolean,
  timeOfDay: TimeOfDay,
  weather: WeatherType,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#0e1116';
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#161b23';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('WORKSTATION TELEMETRY', 24, 34);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 12px "JetBrains Mono", monospace';
  ctx.fillText(`SIMULATED DATA · ${timeOfDay.toUpperCase()} / ${weather.toUpperCase()}`, 24, 78);

  // Simulated CPU / Memory bars
  const metrics = [
    { label: 'CPU LOAD (SIM)', val: 0.38, text: '38%', color: '#d4a373' },
    { label: 'MEMORY (SIM)', val: 0.61, text: '19.5 / 32 GB', color: '#93c5fd' },
    { label: 'GPU FRAME (SIM)', val: 0.24, text: '16.6 ms', color: '#86efac' },
  ];

  metrics.forEach((m, idx) => {
    const y = 112 + idx * 62;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(m.label, 24, y);
    ctx.fillText(m.text, w - 120, y);

    ctx.fillStyle = '#1d2430';
    ctx.fillRect(24, y + 12, w - 48, 12);
    ctx.fillStyle = m.color;
    ctx.fillRect(24, y + 12, (w - 48) * m.val, 12);
  });

  // Agent Activity section
  ctx.fillStyle = '#242b36';
  ctx.fillRect(24, 310, w - 48, 1);

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AI AGENT ACTIVITY (SIMULATED STREAM)', 24, 346);

  ctx.fillStyle = agentModeActive ? '#86efac' : '#94a3b8';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText(agentModeActive ? 'STREAM: ACTIVE (DEMO)' : 'STREAM: PAUSED', 24, 370);

  agentEvents.slice(0, 6).forEach((evt, idx) => {
    const y = 400 + idx * 96;
    ctx.fillStyle = '#151a22';
    ctx.fillRect(24, y, w - 48, 82);
    ctx.strokeStyle = '#262e3a';
    ctx.strokeRect(24, y, w - 48, 82);

    ctx.fillStyle = '#d4a373';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(`${evt.task.toUpperCase()}  ·  ${evt.agentName}`, 38, y + 24);

    ctx.fillStyle = '#64748b';
    ctx.fillText(evt.timestamp, w - 102, y + 24);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '400 13px "DM Sans", sans-serif';
    ctx.fillText(evt.detail.slice(0, 46), 38, y + 48);

    ctx.fillStyle = '#64748b';
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText(evt.fileTarget, 38, y + 68);
  });
}

/**
 * Draws the Smartphone OLED screen texture.
 */
export function createPhoneScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#14181f');
  grad.addColorStop(1, '#1e2430');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.font = '600 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('09:41', 128, 118);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 15px "DM Sans", sans-serif';
  ctx.fillText('Studio Ready', 128, 148);

  // Notification card
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(22, 195, 212, 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Niero's Space", 36, 224);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('Tap to open Contact & Links', 36, 252);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws open Engineering Notebook page texture.
 */
export function createNotebookPageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, 512, 512);

  // Dotted architectural grid
  ctx.fillStyle = 'rgba(100, 92, 80, 0.22)';
  for (let x = 24; x < 500; x += 24) {
    for (let y = 24; y < 500; y += 24) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  ctx.fillStyle = '#2b2824';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Engineering Notes', 36, 56);

  ctx.strokeStyle = '#3d3730';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 92, 220, 120);
  ctx.beginPath();
  ctx.moveTo(36, 152);
  ctx.lineTo(256, 152);
  ctx.stroke();

  ctx.fillStyle = '#5a5248';
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText('• 49" Curved Arc', 36, 260);
  ctx.fillText('• 65% Mech Switch', 36, 294);
  ctx.fillText('• Rigged Character', 36, 328);
  ctx.fillText('• Rapier Desk Plane', 36, 362);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a high-resolution A4 printed CV CanvasTexture for Olabode Olaniyi David
 * placed physically on the studio desk.
 */
export function createCVSheetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1448;
  const ctx = canvas.getContext('2d')!;

  // Crisp archival white paper stock
  ctx.fillStyle = '#faf8f4';
  ctx.fillRect(0, 0, 1024, 1448);

  // Subtle paper margin border
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 976, 1400);

  // Header
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OLABODE OLANIYI DAVID', 512, 92);

  ctx.fillStyle = '#374151';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText('Software Engineer', 512, 126);

  ctx.fillStyle = '#4b5563';
  ctx.font = '400 17px "DM Sans", sans-serif';
  ctx.fillText(
    'Lagos, Nigeria  |  +234 815 943 2789  |  olaniyiolabode99@gmail.com',
    512,
    158,
  );
  ctx.fillText(
    'linkedin.com/in/olaniyi-olabode  |  github.com/Nierowheezy  |  nieroexe.vercel.app',
    512,
    184,
  );

  const drawSectionHeader = (title: string, y: number) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#111827';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, 64, y);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(64, y + 8, 896, 2);
  };

  const drawWrapped = (text: string, x: number, y: number, maxW: number, lh: number): number => {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, curY);
        line = word;
        curY += lh;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lh;
    }
    return curY;
  };

  // Professional Summary
  drawSectionHeader('PROFESSIONAL SUMMARY', 236);
  ctx.fillStyle = '#1f2937';
  ctx.font = '400 17px "DM Sans", sans-serif';
  let y = drawWrapped(
    'Software Engineer with 6+ years of experience architecting, building and operating scalable, secure systems across fintech, media and SaaS. Lead a team of two developers, owning technical design, code quality and delivery. Track record of reducing infrastructure cost, improving performance and shipping payment, CRM and asset management platforms on .NET/C#, Node.js, TypeScript and PostgreSQL.',
    64,
    272,
    896,
    24,
  );

  // Technical Skills
  y += 14;
  drawSectionHeader('TECHNICAL SKILLS', y);
  y += 34;
  ctx.font = '400 16px "DM Sans", sans-serif';
  const skillLines = [
    'Languages: C#, TypeScript, JavaScript, Python, SQL',
    'Backend & Architecture: .NET, Node.js, REST & GraphQL APIs, Clean Architecture, DDD, SOLID, Microservices',
    'Databases & Cloud: PostgreSQL, MySQL, Redis, MongoDB; AWS (EC2, S3, RDS), Azure, GCP',
    'CI/CD & DevOps: GitHub Actions, Jenkins, Azure DevOps, Docker, Kubernetes, Nginx, blue-green deployment',
    'Testing & Security: TDD, BDD, Jest, Cypress, Playwright, SQLi & XSS mitigation, Sentry, Grafana',
    'Frontend: React, Next.js, Angular',
  ];
  for (const s of skillLines) {
    y = drawWrapped(s, 64, y, 896, 22);
  }

  // Professional Experience
  y += 14;
  drawSectionHeader('PROFESSIONAL EXPERIENCE', y);
  y += 34;

  const jobs = [
    {
      title: 'Software Engineer  —  Channels Television / IDS Africa',
      date: 'May 2023 – Present',
      bullets: [
        'Lead a team of two developers reporting to CTO; own technical design, reviews, and delivery.',
        'Built IDS Africa Selfcare Portal (Node.js, Express, Paystack, GitHub Actions), cutting processing 30%.',
        'Developed CRM backend (Node.js, PostgreSQL, Redis, Docker, AWS RDS); AWS blue-green cut loads 40%.',
      ],
    },
    {
      title: 'Software Engineer  —  iTap Solutions',
      date: 'May 2020 – May 2023',
      bullets: [
        'Team lead on Xfund portfolio & asset management platform (Bloomberg APIs, AG-Grid, SignalR).',
        'Containerised multi-tenant Docker deployments & migrated Azure workloads to PostgreSQL.',
      ],
    },
    {
      title: 'Software Engineer  —  Desygner',
      date: 'Apr 2022 – Nov 2022',
      bullets: [
        'Built real-time collaborative editing, cutting page loads 35% and boosting render speed 40%.',
      ],
    },
    {
      title: 'Software Engineer  —  Wema Bank (Delon Jobs)',
      date: '2021 – 2022',
      bullets: [
        'Contributed to ALAT for Business (AngularJS) & mentored cohorts to 80% TDD adoption.',
      ],
    },
  ];

  for (const job of jobs) {
    ctx.fillStyle = '#111827';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(job.title, 64, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4b5563';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(job.date, 960, y);
    ctx.textAlign = 'left';
    y += 24;
    ctx.fillStyle = '#1f2937';
    ctx.font = '400 15.5px "DM Sans", sans-serif';
    for (const b of job.bullets) {
      y = drawWrapped(`• ${b}`, 76, y, 884, 21);
    }
    y += 8;
  }

  // Education
  y += 6;
  drawSectionHeader('EDUCATION', y);
  y += 34;
  ctx.fillStyle = '#111827';
  ctx.font = '600 16.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MSc, Information Technology — National Open University of Nigeria, Lagos', 64, y);
  y += 24;
  ctx.fillText('BSc, Systems Engineering — University of Lagos, Lagos', 64, y);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates an editorial wall portrait CanvasTexture displaying Olabode Olaniyi David's
 * name, monogram, and architectural portrait silhouette for the studio wall.
 */
export function createNamePortraitTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Warm archival linen backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#f3efe7');
  bg.addColorStop(1, '#e8e1d5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // Subtle geometric architectural frame inset
  ctx.fillStyle = '#181c22';
  ctx.fillRect(72, 84, 624, 590);

  // Warm golden hour studio arc behind portrait silhouette
  const sunGrad = ctx.createRadialGradient(384, 340, 20, 384, 340, 260);
  sunGrad.addColorStop(0, '#d4a373');
  sunGrad.addColorStop(0.55, '#8c5e3c');
  sunGrad.addColorStop(1, '#181c22');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(384, 340, 235, 0, Math.PI * 2);
  ctx.fill();

  // Minimalist stylized portrait bust silhouette
  ctx.fillStyle = '#14171c';
  ctx.beginPath();
  ctx.ellipse(384, 315, 76, 94, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(350, 390);
  ctx.lineTo(418, 390);
  ctx.lineTo(430, 442);
  ctx.quadraticCurveTo(545, 470, 582, 674);
  ctx.lineTo(186, 674);
  ctx.quadraticCurveTo(223, 470, 338, 442);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(212, 163, 115, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(384, 315, 77, -0.45, 0.75);
  ctx.stroke();

  // Editorial typography beneath portrait
  ctx.fillStyle = '#181c22';
  ctx.textAlign = 'center';
  ctx.font = '700 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OLABODE', 384, 764);
  ctx.fillText('OLANIYI DAVID', 384, 816);

  ctx.fillStyle = '#8c5e3c';
  ctx.fillRect(284, 844, 200, 2);

  ctx.fillStyle = '#4b443b';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText('Software Engineer', 384, 888);

  ctx.fillStyle = '#736a5d';
  ctx.font = '400 17px "JetBrains Mono", monospace';
  ctx.fillText('LAGOS · SYSTEMS & 3D WEB', 384, 926);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a 1024x1024 procedural skin, hairline fade, groomed beard, brow, and lip
 * texture centered at u=0.5 (+Z front face) with the UV seam at the back of the head.
 */
export function createHeadSkinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Rich warm deep skin base with subtle vertical tonal warmth
  const skinGrad = ctx.createLinearGradient(0, 120, 0, 950);
  skinGrad.addColorStop(0, '#5a3520');
  skinGrad.addColorStop(0.45, '#684028');
  skinGrad.addColorStop(0.75, '#603a24');
  skinGrad.addColorStop(1, '#4c2c1a');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle warm undertone on cheeks & forehead
  const cheekGlow = (cx: number, cy: number, r: number, alpha: number) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, `rgba(148, 86, 56, ${alpha})`);
    g.addColorStop(1, 'rgba(148, 86, 56, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  };
  cheekGlow(445, 535, 65, 0.24);
  cheekGlow(579, 535, 65, 0.24);
  cheekGlow(512, 390, 95, 0.14);

  // Subtle ambient occlusion in eye sockets
  const socketShade = (cx: number, cy: number) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
    g.addColorStop(0, 'rgba(32, 16, 10, 0.36)');
    g.addColorStop(1, 'rgba(32, 16, 10, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 40, cy - 40, 80, 80);
  };
  socketShade(462, 476);
  socketShade(562, 476);

  // Tapered hairline & scalp hair at top & back (seam-free across u=0 / u=1)
  const hairGrad = ctx.createLinearGradient(0, 0, 0, 380);
  hairGrad.addColorStop(0, '#141110');
  hairGrad.addColorStop(0.68, '#171311');
  hairGrad.addColorStop(1, 'rgba(23, 19, 17, 0)');
  ctx.fillStyle = hairGrad;
  ctx.fillRect(0, 0, 1024, 380);

  // Lower nape fade on the back of the head (u < 0.26 or u > 0.74)
  const napeGrad = ctx.createLinearGradient(0, 260, 0, 740);
  napeGrad.addColorStop(0, '#161210');
  napeGrad.addColorStop(0.55, 'rgba(24, 19, 16, 0.78)');
  napeGrad.addColorStop(1, 'rgba(24, 19, 16, 0)');
  ctx.fillStyle = napeGrad;
  ctx.fillRect(0, 260, 290, 480);
  ctx.fillRect(734, 260, 290, 480);

  // Clean sideburn taper connecting temples to jawline beard
  ctx.fillStyle = 'rgba(24, 18, 15, 0.75)';
  ctx.beginPath();
  ctx.ellipse(365, 540, 20, 115, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(659, 540, 20, 115, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Groomed jawline beard & chin fade (smooth alpha edge, zero harsh step)
  const beardGrad = ctx.createRadialGradient(512, 745, 45, 512, 745, 195);
  beardGrad.addColorStop(0, 'rgba(22, 17, 15, 0.88)');
  beardGrad.addColorStop(0.65, 'rgba(24, 18, 15, 0.72)');
  beardGrad.addColorStop(1, 'rgba(24, 18, 15, 0)');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.ellipse(512, 745, 175, 130, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clear upper cheek skin above jawline beard
  ctx.fillStyle = '#663e27';
  ctx.beginPath();
  ctx.ellipse(512, 595, 118, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cleanly shaped eyebrows
  ctx.strokeStyle = '#181311';
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(432, 444);
  ctx.quadraticCurveTo(462, 434, 490, 442);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(534, 442);
  ctx.quadraticCurveTo(562, 434, 592, 444);
  ctx.stroke();

  // Groomed mustache
  ctx.fillStyle = 'rgba(22, 17, 15, 0.88)';
  ctx.beginPath();
  ctx.moveTo(462, 622);
  ctx.quadraticCurveTo(512, 604, 562, 622);
  ctx.quadraticCurveTo(512, 628, 462, 622);
  ctx.fill();

  // Natural upper & lower lips
  ctx.fillStyle = '#47271a';
  ctx.beginPath();
  ctx.ellipse(512, 646, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#532f20';
  ctx.beginPath();
  ctx.ellipse(512, 656, 32, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle mouth crease line
  ctx.strokeStyle = 'rgba(24, 12, 8, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(476, 650);
  ctx.quadraticCurveTo(512, 654, 548, 650);
  ctx.stroke();

  // Subtle organic skin micro-grain
  for (let i = 0; i < 2400; i++) {
    const px = (i * 197) % 1024;
    const py = 260 + ((i * 313) % 660);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,220,190,0.02)' : 'rgba(18,10,6,0.03)';
    ctx.fillRect(px, py, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates an architectural round studio wall clock face (Lagos · WAT · UTC+1).
 */
export function createWallClockFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  // Matte warm porcelain dial background
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 256);
  bg.addColorStop(0, '#f8f5ef');
  bg.addColorStop(0.85, '#ede7dc');
  bg.addColorStop(1, '#dfd7ca');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Outer chapter ring
  ctx.strokeStyle = 'rgba(30, 34, 42, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  // 60 minute ticks + 12 hour markers
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const rOuter = 218;
    const rInner = isHour ? 194 : 208;
    ctx.strokeStyle = isHour ? '#191d24' : 'rgba(25, 29, 36, 0.45)';
    ctx.lineWidth = isHour ? 4.5 : 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.stroke();
  }

  // Cardinal numerals (12, 3, 6, 9)
  ctx.fillStyle = '#171a21';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - 160);
  ctx.fillText('3', cx + 162, cy + 2);
  ctx.fillText('6', cx, cy + 164);
  ctx.fillText('9', cx - 162, cy + 2);

  // Subtle dial typography
  ctx.fillStyle = '#6b5b4a';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText("NIERO'S SPACE", cx, cy - 68);

  ctx.fillStyle = '#8b6236';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('LAGOS · UTC+1', cx, cy + 78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
