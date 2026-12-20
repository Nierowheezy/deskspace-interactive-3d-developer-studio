export type ProjectCategory =
  | 'Fintech & Enterprise'
  | 'AI & Developer Tools'
  | 'Web Apps & Civic'
  | 'Open Source & UI';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  summary: string;
  architecture: string;
  stack: string[];
  featured?: boolean;
  previewImage?: string;
  liveDemoType?: 'shader-wave' | 'audio-synth' | 'spatial-grid';
  liveUrl?: string;
  repositoryLabel?: string;
  repositoryUrl?: string;
  extraLinks?: ProjectLink[];
}

export interface TechnicalSkillGroup {
  domain: string;
  items: { name: string; focus: string }[];
}

export interface StudioBook {
  id: string;
  title: string;
  author: string;
  topic: string;
  spineColor: string;
  accentColor: string;
  height: number;
  thickness: number;
  summary: string;
  keyTakeaways: string[];
}

export interface NotebookEntry {
  id: string;
  title: string;
  dateLabel: string;
  topic: string;
  body: string[];
  sketchCaption: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  context: string;
  period: string;
  focus: string;
  bullets: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
}

export type AgentTaskKind =
  | 'Research'
  | 'Coding'
  | 'Testing'
  | 'Reviewing'
  | 'Writing'
  | 'Deploying';

export interface AgentScriptStep {
  agentName: string;
  task: AgentTaskKind;
  detail: string;
  fileTarget: string;
}

export const CV_PDF_URL =
  '/assets/cv/Olabode_Olaniyi_David_CV_Software_Engineer.pdf';

/**
 * CENTRAL PORTFOLIO CONFIGURATION — OLABODE OLANIYI DAVID
 */
export const PORTFOLIO_CONFIG = {
  studioTitle: "Niero's Space",
  profile: {
    displayName: 'Olabode Olaniyi David',
    role: 'Software Engineer',
    location: 'Lagos, Nigeria',
    phone: '+234 815 943 2789',
    bio: 'Software Engineer with 6+ years of experience architecting, building and operating scalable, secure systems across fintech, media and SaaS. Lead a team of two developers, owning technical design, code quality and delivery. Track record of reducing infrastructure cost, improving performance and shipping payment, CRM and asset management platforms on .NET/C#, Node.js, TypeScript and PostgreSQL, backed by CI/CD, containerisation and automated testing.',
    availability: 'Open to Senior Software Engineering & Systems Architecture roles',
    editableNotice:
      'Sourced from Olabode Olaniyi David CV · Editable in src/config/portfolioConfig.ts.',
  },

  experience: [
    {
      id: 'exp-channels',
      role: 'Software Engineer',
      context: 'Channels Television / IDS Africa · Lagos, Nigeria (Hybrid)',
      period: 'May 2023 – Present',
      focus:
        'Lead a team of two developers reporting to the CTO, owning technical design, payment & CRM platforms, AWS infrastructure optimisation, and live-streaming delivery.',
      bullets: [
        'Lead a team of two developers, reporting to the CTO: translate business requirements into technical work, review code, mentor developers and own delivery from concept through deployment and support.',
        'Built and maintain the IDS Africa Selfcare Portal (Node.js, Express.js, Paystack API, GitHub Actions CI/CD on Linux servers), cutting subscription processing time by 30% and raising payment success rates by 25%.',
        'Developed a CRM backend (Node.js, PostgreSQL, Redis, Docker, AWS RDS) for payment and subscription management, improving workflow efficiency by 20%.',
        'Optimised the Channels TV web application on AWS (EC2, S3, RDS) with blue-green deployments, cutting page load times by 40%.',
        'Optimised live-streaming infrastructure (AWS EC2, Wowza, OBS Studio), lifting stream engagement across social platforms by 40%.',
      ],
    },
    {
      id: 'exp-itap',
      role: 'Software Engineer',
      context: 'iTap Solutions · Remote, Lagos, Nigeria',
      period: 'May 2020 – May 2023',
      focus:
        'Team lead on Xfund portfolio and asset management platform, multi-tenant containerised deployments, and Azure-to-PostgreSQL migration.',
      bullets: [
        'Served as team lead on Xfund: coordinated developers, reviewed code and drove releases while staying hands-on.',
        'Spearheaded Xfund, a portfolio and asset management platform with automated daily valuations and financial instrument management, integrating Bloomberg APIs, AG-Grid and Telerik.',
        'Containerised multi-tenant deployments with Docker across Apache, IIS and Nginx, and migrated infrastructure from Azure to a self-hosted PostgreSQL platform, significantly reducing operating costs while maintaining high availability.',
        'Implemented SignalR real-time feedback for long-running operations and protections against SQL injection and XSS.',
      ],
    },
    {
      id: 'exp-desygner',
      role: 'Software Engineer',
      context: 'Desygner · Remote, Australia',
      period: 'Apr 2022 – Nov 2022',
      focus:
        'Real-time collaborative editing and rendering performance engineering for a graphic design web editor.',
      bullets: [
        'Built real-time collaborative editing for a graphic design web editor and optimised performance, cutting page load times by 35% and improving rendering speed by 40%.',
      ],
    },
    {
      id: 'exp-wema',
      role: 'Software Engineer',
      context: 'Wema Bank (Delon Jobs) · Lagos, Nigeria',
      period: 'Jun 2021 – Dec 2021; Aug 2022 – Sep 2022',
      focus:
        'Enterprise fintech web engineering on ALAT for Business, CI/CD integration, and graduate developer mentorship.',
      bullets: [
        'Contributed to the ALAT for Business enterprise application (AngularJS); integrated CI/CD pipelines, improving deployment frequency by 25% and reducing deployment errors by 10%.',
        'Trained graduate cohorts in React, Redux and Git; mentored trainees one-on-one and enforced coding standards through code reviews, with 80% adopting TDD (Jest, React Testing Library).',
      ],
    },
  ] as ExperienceEntry[],

  education: [
    {
      degree: 'MSc, Information Technology',
      institution: 'National Open University of Nigeria, Lagos',
      year: 'Aug 2023',
    },
    {
      degree: 'BSc, Systems Engineering',
      institution: 'University of Lagos, Lagos',
      year: 'Nov 2018',
    },
  ] as EducationEntry[],

  skills: [
    {
      domain: 'Languages & Frontend',
      items: [
        { name: 'C#, TypeScript, JavaScript, Python, SQL', focus: 'Strongly-typed backend and interactive web systems' },
        { name: 'React, Next.js, Angular', focus: 'Component architecture, real-time editors, and enterprise SPAs' },
      ],
    },
    {
      domain: 'Backend & Architecture',
      items: [
        { name: '.NET, Node.js, REST & GraphQL APIs', focus: 'Clean Architecture, DDD, SOLID, Microservices' },
        { name: 'Event-Driven & Multi-Tenant Systems', focus: 'SignalR real-time feedback, Paystack & Bloomberg integrations' },
      ],
    },
    {
      domain: 'Databases, Cloud & DevOps',
      items: [
        { name: 'PostgreSQL, MySQL, Redis, MongoDB', focus: 'High-availability data modelling and caching' },
        { name: 'AWS (EC2, S3, RDS), Azure, GCP', focus: 'Docker, Kubernetes, Nginx, GitHub Actions, Jenkins, Azure DevOps, blue-green deployment' },
      ],
    },
    {
      domain: 'Testing, Security & Delivery',
      items: [
        { name: 'TDD, BDD, Jest, Cypress, Playwright', focus: 'SQL injection & XSS mitigation, Sentry, Grafana' },
        { name: 'Technical Leadership & Agile', focus: 'Code review, mentoring, Scrum / Kanban, Jira, Confluence' },
      ],
    },
  ] as TechnicalSkillGroup[],

  projects: [
    // --- FINTECH & ENTERPRISE ---
    {
      id: 'mintbank-mova',
      title: 'Mintbank (Mova) Digital Banking',
      subtitle: 'Full-Stack Neobank · Double-Entry Ledger, Stripe & KYC/AML',
      category: 'Fintech & Enterprise',
      featured: true,
      summary:
        'Production-grade digital banking platform with ACID row-locked transfers, append-only double-entry ledger, Stripe Payment Intents & Connect payouts, KYC verification tiers, TOTP 2FA, and fail-closed sanctions/AML monitoring.',
      architecture:
        'React 19 SPA + Express/TypeScript/Prisma/PostgreSQL monorepo with rotating HTTP-only refresh tokens, Swagger OpenAPI docs, and webhook-authoritative deposits.',
      stack: ['React 19', 'TypeScript', 'Express', 'Prisma', 'PostgreSQL', 'Stripe', 'JWT'],
      liveUrl: 'https://mova-ui.onrender.com',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/mintbank',
      extraLinks: [
        { label: 'API Docs', url: 'https://mova-api-z5gh.onrender.com/api-docs/' },
        { label: 'Healthz', url: 'https://mova-api-z5gh.onrender.com/healthz' },
      ],
    },
    {
      id: 'proofmark',
      title: 'Proofmark',
      subtitle: 'Payment-Verified Traction Proofs & Embeddable Badges',
      category: 'Fintech & Enterprise',
      featured: true,
      summary:
        'Platform for founders and makers to generate cryptographically verifiable revenue and traction proofs via Paystack without exposing private dashboards, complete with embeddable badges.',
      architecture:
        'Next.js App Router frontend backed by Cloudflare Workers and Cloudflare D1 edge SQL persistence.',
      stack: ['Next.js', 'TypeScript', 'Cloudflare Workers', 'Cloudflare D1', 'Paystack', 'Tailwind CSS'],
      liveUrl: 'https://proofmark-ten.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/proofmark',
    },
    {
      id: 'ids-selfcare-crm',
      title: 'IDS Africa Selfcare Portal & CRM',
      subtitle: 'Payment Orchestration & Subscription Management',
      category: 'Fintech & Enterprise',
      featured: true,
      summary:
        'Built and maintain the IDS Africa Selfcare Portal and supporting CRM backend—cutting subscription processing time by 30% and raising payment success rates by 25%.',
      architecture:
        'Node.js + Express.js backend with Redis caching, Paystack webhook verification, PostgreSQL on AWS RDS, Docker, and GitHub Actions CI/CD.',
      stack: ['Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'Paystack API', 'AWS RDS', 'Docker'],
      liveDemoType: 'audio-synth',
      liveUrl: 'https://ids-africa-selfcare-portal-fe.vercel.app/',
    },
    {
      id: 'ids-invoice-generator',
      title: 'IDS Africa Invoice Generator',
      subtitle: 'Automated Enterprise Billing & Invoice Workflow',
      category: 'Fintech & Enterprise',
      summary:
        'Interactive billing and PDF-ready invoice generator built for IDS Africa operations, streamlining itemized line calculation, tax breakdowns, and client billing dispatch.',
      architecture:
        'Client-side React/TypeScript document engine with live print layout formatting and instant invoice export.',
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'Billing UI'],
      liveUrl: 'https://ids-africa-invoice-generator.vercel.app/',
    },
    {
      id: 'stack-payment',
      title: 'Stack Payment',
      subtitle: 'Modern Payment Checkout & Transaction Interface',
      category: 'Fintech & Enterprise',
      summary:
        'Sleek fintech checkout and transaction flow crafted for fast payment verification, transparent fee breakdowns, and seamless user confirmation.',
      architecture:
        'Responsive React SPA with modular payment state machine and real-time validation.',
      stack: ['React', 'TypeScript', 'Payments UX', 'Tailwind CSS'],
      liveUrl: 'https://stack-payment.vercel.app/',
    },
    {
      id: 'xfund-asset-platform',
      title: 'Xfund Portfolio & Asset Management',
      subtitle: 'Automated Daily Valuations & Multi-Tenant Infrastructure',
      category: 'Fintech & Enterprise',
      featured: true,
      summary:
        'Led engineering on Xfund, an institutional portfolio and asset management platform featuring automated daily valuations, Bloomberg API instrument feeds, AG-Grid, SignalR real-time feedback, and containerised PostgreSQL.',
      architecture:
        '.NET/C# Clean Architecture with SignalR live progress channels, Dockerised multi-tenant routing across Nginx/IIS/Apache, and XSS/SQLi hardening.',
      stack: ['.NET / C#', 'PostgreSQL', 'SignalR', 'Docker', 'Bloomberg API', 'AG-Grid'],
      liveDemoType: 'spatial-grid',
    },
    {
      id: 'trafficguard',
      title: 'TrafficGuard Analytics SaaS',
      subtitle: 'GA4 & Search Console Anomaly Detection + Stripe Billing',
      category: 'Fintech & Enterprise',
      summary:
        'Web analytics SaaS integrating Google Analytics 4 and Search Console with a Python statsmodels ARIMA forecasting/anomaly engine, Slack & Teams alerts, and Stripe subscriptions.',
      architecture:
        'Next.js 15 + Supabase PostgreSQL + Python statistical anomaly microservice with Stripe billing webhooks.',
      stack: ['Next.js 15', 'TypeScript', 'Supabase', 'Python', 'ARIMA', 'Stripe'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/TrafficGuard',
    },
    {
      id: 'hrpayhub',
      title: 'HRPayHub & Workforce Management',
      subtitle: 'Payroll, Attendance & Employee Operations Suite',
      category: 'Fintech & Enterprise',
      summary:
        'Comprehensive workforce operations suite covering payroll runs, attendance logs, leave workflows, and project time tracking.',
      architecture:
        'Modular React + TypeScript frontend integrated with Firebase Authentication and Firestore security rules.',
      stack: ['React', 'TypeScript', 'Firebase', 'Firestore', 'Tailwind CSS'],
      repositoryLabel: 'HRPayHub Repo',
      repositoryUrl: 'https://github.com/Nierowheezy/hrpayhub',
      extraLinks: [
        { label: 'HR Management Repo', url: 'https://github.com/Nierowheezy/hr-management' },
      ],
    },
    {
      id: 'axion-api',
      title: 'Axion School Management API',
      subtitle: 'Multi-Role RBAC REST API with Redis & MongoDB',
      category: 'Fintech & Enterprise',
      summary:
        'Enterprise-grade REST API for managing schools, classrooms, and student enrollments with role-based access control and dynamic module dispatch.',
      architecture:
        'Node.js + Express REST services backed by MongoDB persistence, Redis caching/rate-limiting, and JWT authentication.',
      stack: ['Node.js', 'MongoDB', 'Redis', 'JWT', 'RBAC'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/axion',
    },

    // --- AI & DEVELOPER TOOLS ---
    {
      id: 'ai-buildflow',
      title: 'AI BuildFlow & Docs',
      subtitle: 'File-Backed, Spec-Driven AI Coding Workflow CLI',
      category: 'AI & Developer Tools',
      featured: true,
      summary:
        'Zero-lock-in CLI (`npx create-ai-buildflow@latest`) that scaffolds structured specification, planning, and verification workflows across Codex, Claude Code, GitHub Copilot, and OpenCode.',
      architecture:
        'Node.js CLI package paired with a Next.js + MDX documentation portal deployed on Vercel.',
      stack: ['TypeScript', 'Node.js CLI', 'Next.js', 'MDX', 'AI Workflows'],
      liveUrl: 'https://ai-buildflow-dev.vercel.app/',
      repositoryLabel: 'CLI Repo',
      repositoryUrl: 'https://github.com/Nierowheezy/ai-buildflow',
      extraLinks: [
        { label: 'Docs Repo', url: 'https://github.com/Nierowheezy/ai-buildflow-dev' },
      ],
    },
    {
      id: 'libwatch',
      title: 'LibWatch v2.0 + MCP Server',
      subtitle: 'Real-Time NPM & GitHub Release Intelligence for Developers & AI Agents',
      category: 'AI & Developer Tools',
      featured: true,
      summary:
        'Live package intelligence dashboard tracking NPM downloads, GitHub releases, 30-day sparklines, and security advisories—exposing both a REST API and a native Model Context Protocol (`/api/mcp`) endpoint for AI agents.',
      architecture:
        'React 19 + Recharts frontend paired with an Express server, in-memory TTL cache, and MCP tool protocol handlers.',
      stack: ['React 19', 'TypeScript', 'Express', 'MCP Server', 'Recharts', 'NPM/GitHub APIs'],
      liveUrl: 'https://libwatch.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/LibWatch',
    },
    {
      id: 'burnish',
      title: 'Burnish Design System Skill',
      subtitle: '21 Curated Themes · 50 Archetypes · 58-Gate Quality Audit',
      category: 'AI & Developer Tools',
      featured: true,
      summary:
        'Anti-AI-slop design system skill (`npx skills add Nierowheezy/burnish`) combining 21 curated palettes, 21 structural layouts, 50 real-product component archetypes, and a 58-gate CSS/contrast audit.',
      architecture:
        'Markdown/scripted skill specification paired with an interactive editorial showcase site.',
      stack: ['Design Systems', 'CSS Architecture', 'WCAG Contrast', 'Skills CLI', 'React'],
      liveUrl: 'https://burnish-website.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/burnish',
    },
    {
      id: 'freestack-hub',
      title: 'FreeStack Hub',
      subtitle: 'Curated Directory of Free Developer Tools Across 21 Categories',
      category: 'AI & Developer Tools',
      summary:
        'High-speed searchable directory of free-tier cloud, API, database, and design tools across 21 developer categories with instant Fuse.js fuzzy search and offline PWA support.',
      architecture:
        'React + Vite + Tailwind CSS v4 + Fuse.js client search engine with Service Worker PWA manifest.',
      stack: ['React', 'Vite', 'Tailwind CSS v4', 'Fuse.js', 'PWA'],
      liveUrl: 'https://freestackhub.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/freestack.hub',
    },
    {
      id: 'ai-dev-kit-skills',
      title: 'AI Dev Kit & Nierowheezy Skills',
      subtitle: 'Stack-Agnostic Agent Memory, Rules & Installable SKILL.md Modules',
      category: 'AI & Developer Tools',
      summary:
        'Portable engineering playbooks, session memory persistence, and reusable `SKILL.md` modules installable directly via `npx skills@latest add Nierowheezy/skills`.',
      architecture:
        'Structured repository of agent rulebooks, verification scripts, and cross-tool templates.',
      stack: ['AI Agents', 'SKILL.md', 'Prompt Architecture', 'CLI'],
      repositoryLabel: 'AI Dev Kit',
      repositoryUrl: 'https://github.com/Nierowheezy/ai-dev-kit',
      extraLinks: [
        { label: 'Skills Repo', url: 'https://github.com/Nierowheezy/Skills' },
      ],
    },
    {
      id: 'awesome-llms-txt',
      title: 'Awesome llms.txt & Validator CLI',
      subtitle: 'Community Registry & Node.js Validator for the llms.txt Web Standard',
      category: 'AI & Developer Tools',
      summary:
        'Curated directory of production `llms.txt` implementations alongside a Node.js CLI validator ensuring spec compliance for AI-readable documentation.',
      architecture:
        'Open-source Markdown registry + Node.js parser/validator CLI.',
      stack: ['Node.js', 'CLI', 'llms.txt Spec', 'Markdown'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/awesome-llms-txt',
    },
    {
      id: 'certora-generator',
      title: 'Certora Certificate Engine',
      subtitle: 'Pixel-Accurate PNG & PDF Certificate Rendering via Puppeteer',
      category: 'AI & Developer Tools',
      summary:
        'High-precision certificate generation pipeline rendering crisp custom typography, seals, and layouts into print-ready PNG and PDF credentials.',
      architecture:
        'Next.js + Tailwind CSS template engine piped through headless Chromium/Puppeteer.',
      stack: ['Next.js', 'TypeScript', 'Puppeteer', 'Tailwind CSS', 'PDF'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/certora',
    },
    {
      id: 'html-tags-utils',
      title: 'html-tags-utils (NPM Package)',
      subtitle: 'Typed HTML Tag Categorizer, Void-Element Checker & Documentation',
      category: 'Open Source & UI',
      summary:
        'Published TypeScript NPM library providing semantic HTML5 tag metadata, void-element lookups, deprecated-tag checks, and interactive web documentation.',
      architecture:
        'Zero-dependency TypeScript ESM/CJS package with interactive Vercel docs site.',
      stack: ['TypeScript', 'NPM Package', 'HTML5 Spec', 'Vercel'],
      liveUrl: 'https://html-tags-utils-docs.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/html-tags-utils',
    },
    {
      id: 'use-dark-switch',
      title: 'use-dark-switch (NPM Hook)',
      subtitle: 'SSR-Safe React Dark Mode Hook with Cross-Tab Synchronization',
      category: 'Open Source & UI',
      summary:
        'Lightweight, SSR-safe React hook for managing dark/light/system themes with localStorage persistence and automatic cross-tab synchronization.',
      architecture:
        'Custom React hook published to NPM with interactive demo site on Netlify.',
      stack: ['React', 'TypeScript', 'NPM Package', 'SSR-Safe'],
      liveUrl: 'https://use-dark-switch.netlify.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/use-dark-switch',
    },
    {
      id: 'resources-code',
      title: 'Resources Code',
      subtitle: 'Curated Engineering References & Code Snippet Catalog',
      category: 'Open Source & UI',
      summary:
        'Cleanly indexed developer resource hub organizing frameworks, tooling guides, and practical code references for fast lookup.',
      architecture:
        'React + TypeScript + Vite static web application deployed on Vercel.',
      stack: ['React', 'TypeScript', 'Vite', 'Vercel'],
      liveUrl: 'https://resources-code.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/resources-code',
    },

    // --- WEB APPS, CIVIC & SPATIAL ---
    {
      id: 'postcode-atlas',
      title: 'Nigerian Postalcode Atlas',
      subtitle: 'Interactive Geographic Postal Code & Region Explorer for Nigeria',
      category: 'Web Apps & Civic',
      featured: true,
      summary:
        'Fast interactive atlas enabling instant lookup and exploration of Nigerian postal codes across states, LGAs, and urban districts.',
      architecture:
        'Indexed postal dataset paired with responsive client-side filtering and map/region visualization.',
      stack: ['TypeScript', 'React', 'Geodata', 'Search', 'Vercel'],
      liveUrl: 'https://nigerian-postalcode-atlas.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/postcode-atlas',
    },
    {
      id: 'fibrex-monitor',
      title: 'FibreX Monitor',
      subtitle: 'Optical Fiber & Network Telemetry Monitoring Dashboard',
      category: 'Web Apps & Civic',
      summary:
        'Real-time network telemetry and fiber link health monitoring dashboard built to surface latency spikes, outages, and node diagnostics.',
      architecture:
        'Modular TypeScript telemetry UI with structured node status feeds and alert indicators.',
      stack: ['TypeScript', 'Network Telemetry', 'Monitoring', 'React'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/FibreX-Monitor',
    },
    {
      id: 'iwitness-channels',
      title: 'Channels TV iWitness',
      subtitle: 'Citizen Journalism & Verified Media Submission Portal',
      category: 'Web Apps & Civic',
      featured: true,
      summary:
        'Public citizen-reporting platform enabling viewers to submit breaking eyewitness reports, photos, and videos directly to Channels Television newsrooms.',
      architecture:
        'Media-optimized web application integrated with cloud upload pipelines and editorial moderation queues.',
      stack: ['React', 'TypeScript', 'Media Uploads', 'AWS', 'Broadcast Ops'],
      liveUrl: 'https://iwitness-channelstv.vercel.app/',
    },
    {
      id: 'know-your-rights-ng',
      title: 'Know Your Rights NG',
      subtitle: 'Civic & Constitutional Legal Rights Guide for Nigerians',
      category: 'Web Apps & Civic',
      summary:
        'Accessible civic web application translating Nigerian constitutional and everyday legal rights into clear, searchable citizen guidance.',
      architecture:
        'Static-first React/Next.js information architecture optimized for mobile legibility and instant topic lookup.',
      stack: ['React', 'TypeScript', 'Civic Tech', 'Tailwind CSS'],
      liveUrl: 'https://know-your-rights-ng.vercel.app/',
    },
    {
      id: 'tiny-office-life',
      title: 'Tiny Office Life',
      subtitle: 'Interactive Browser Office Simulation & Mini-World',
      category: 'Web Apps & Civic',
      summary:
        'Playful interactive office simulation featuring dynamic characters, daily workplace routines, and responsive browser animations.',
      architecture:
        'Real-time loop-driven interactive frontend simulation deployed on Vercel.',
      stack: ['TypeScript', 'React', 'Simulation', 'Animation'],
      liveUrl: 'https://tiny-office-life.vercel.app/',
    },
    {
      id: 'chatup',
      title: 'ChatUp Real-Time Messenger',
      subtitle: 'MERN Stack + Socket.io Live Chat with Cloudinary Media',
      category: 'Web Apps & Civic',
      summary:
        'Full-stack real-time messaging app supporting instant Socket.io channels, online presence, image sharing via Cloudinary, and JWT session auth.',
      architecture:
        'MongoDB + Express + React + Node.js with Socket.io WebSockets, Zustand state, and DaisyUI.',
      stack: ['MongoDB', 'Express', 'React', 'Socket.io', 'Zustand', 'Cloudinary'],
      liveUrl: 'https://chatup-lful.onrender.com/login',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/chatup',
    },
    {
      id: 'techrity-dashboard',
      title: 'Techrity Mentor & Program Dashboard',
      subtitle: 'Responsive EdTech & Cohort Management Interface',
      category: 'Open Source & UI',
      summary:
        'Polished mentorship and cohort management dashboard featuring animated transitions, KPI summaries, and structured session scheduling.',
      architecture:
        'Next.js + Tailwind CSS + Framer Motion responsive dashboard architecture.',
      stack: ['Next.js', 'TypeScript', 'Framer Motion', 'Tailwind CSS'],
      liveUrl: 'https://v0-mently-fe-test-challenge.vercel.app/',
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/Techrity-Dashboard',
    },
    {
      id: 'draw-canvas',
      title: 'Draw — Collaborative Sketching Canvas',
      subtitle: 'Real-Time Multi-User Browser Drawing & Sketch App',
      category: 'Open Source & UI',
      summary:
        'Interactive browser drawing canvas synced across connected sessions with clean stroke persistence and responsive pointer input.',
      architecture:
        'React + TypeScript HTML5 Canvas engine backed by Firebase real-time sync.',
      stack: ['React', 'TypeScript', 'HTML5 Canvas', 'Firebase'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/draw',
    },
    {
      id: 'yip-energy',
      title: 'Yip Energy Portal',
      subtitle: 'Energy Utility Customer & Operations Web Portal',
      category: 'Web Apps & Civic',
      summary:
        'Authentication-gated customer and operations portal built for Yip Energy meter management, billing access, and account workflows.',
      architecture:
        'React/Next.js web application with protected portal routing and responsive dashboard layouts.',
      stack: ['React', 'TypeScript', 'Auth Portal', 'Vercel'],
      liveUrl: 'https://yip-energy.vercel.app/login',
    },
    {
      id: 'el-eclat-nigeria',
      title: 'El Eclat Nigeria Limited — Brand Suite',
      subtitle: 'Corporate Web Platform & 8 Multi-Concept Design Explorations',
      category: 'Open Source & UI',
      summary:
        'Complete corporate web presence and multi-iteration architectural design showcase built for El Eclat Nigeria Limited across 8 distinct live Vercel deployments.',
      architecture:
        'Responsive brand storytelling, service catalogs, and multi-variant layout systems.',
      stack: ['Next.js', 'React', 'Tailwind CSS', 'Brand Design'],
      liveUrl: 'https://el-eclat-nigeria-limited-website-on-xi.vercel.app/',
      extraLinks: [
        { label: 'Concept 2', url: 'https://el-eclat-nigeria-limited-website-on.vercel.app/' },
        { label: 'Concept 3', url: 'https://el-eclat-nigeria-limited-website-th.vercel.app/' },
        { label: 'Concept 4', url: 'https://el-eclat-nigeria-limited-website-fo.vercel.app/' },
        { label: 'Concept 5', url: 'https://el-eclat-nigeria-limited-website-fi.vercel.app/' },
        { label: 'Concept 6', url: 'https://el-eclat-nigeria-limited-website-se.vercel.app/' },
        { label: 'Concept 7', url: 'https://el-eclat-nigeria-limited-website-ei.vercel.app/' },
        { label: 'Concept 8', url: 'https://el-eclat-nigeria-limited-website-si-pi.vercel.app/' },
      ],
    },
    {
      id: 'ai-automation-portfolio',
      title: 'AI Automation Portfolio',
      subtitle: 'Workflow Automation & Applied AI Systems Showcase',
      category: 'AI & Developer Tools',
      summary:
        'Dedicated portfolio presenting automated pipelines, LLM integrations, and workflow engineering case studies.',
      architecture:
        'Modern Next.js/React showcase optimized for fast interactive browsing.',
      stack: ['Next.js', 'AI Automation', 'TypeScript', 'Tailwind CSS'],
      liveUrl: 'https://ai-automation-portfolio-six.vercel.app/',
    },
    {
      id: 'niero-personal-editions',
      title: 'Niero Personal Editions (niero.exe & Classic)',
      subtitle: 'Previous Interactive Developer Portfolio Releases',
      category: 'Open Source & UI',
      summary:
        'Prior iterations of Niero’s personal engineering portfolio, including the OS-inspired `nieroexe` edition and minimalist classic showcase.',
      architecture:
        'React/Next.js portfolio builds featuring custom interactive windows and responsive motion.',
      stack: ['React', 'Next.js', 'TypeScript', 'Motion'],
      liveUrl: 'https://nieroexe.vercel.app/',
      extraLinks: [
        { label: 'Classic Site', url: 'https://niero.vercel.app/' },
      ],
    },
    {
      id: 'alphaglobal',
      title: 'AlphaGlobal Web Platform',
      subtitle: 'Enterprise Web & Service Showcase',
      category: 'Web Apps & Civic',
      summary:
        'Full web platform architecture developed for AlphaGlobal business services and client engagement.',
      architecture:
        'Modular frontend codebase with structured routing and responsive UI components.',
      stack: ['TypeScript', 'React', 'Web Platform'],
      repositoryLabel: 'GitHub',
      repositoryUrl: 'https://github.com/Nierowheezy/alphaglobal',
    },
    {
      id: 'task-crud-apps',
      title: 'Next.js & React CRUD Task Apps',
      subtitle: 'Full-Cycle Task Persistence & Clean State Architecture',
      category: 'Open Source & UI',
      summary:
        'Pair of responsive CRUD task managers built with Next.js and React demonstrating optimistic UI state, filtering, and clean component composition.',
      architecture:
        'Component-driven state management deployed to Vercel.',
      stack: ['Next.js', 'React', 'CRUD', 'TypeScript'],
      liveUrl: 'https://v0-next-js-to-do-list-omega.vercel.app/',
      extraLinks: [
        { label: 'CRUD v1', url: 'https://todo-list-crud-tau.vercel.app/' },
      ],
    },
    {
      id: 'collaborative-design-engine',
      title: 'Desygner Web Editor & Channels AWS Ops',
      subtitle: '40% Render Speedup & Zero-Downtime Blue-Green Streaming',
      category: 'Fintech & Enterprise',
      summary:
        'Engineered real-time collaborative editing for Desygner (cutting load times 35% and boosting render speed 40%) and optimised Channels TV AWS blue-green deployments and Wowza live-streaming pipelines.',
      architecture:
        'Low-latency state synchronization paired with blue-green AWS EC2/S3/RDS deployment automation and Wowza/OBS live-streaming optimization.',
      stack: ['TypeScript', 'React', 'AWS EC2/S3/RDS', 'Blue-Green CI/CD', 'Wowza'],
      liveDemoType: 'shader-wave',
    },
  ] as PortfolioProject[],

  books: [
    {
      id: 'book-ddd',
      title: 'Domain-Driven Design',
      author: 'Backend & Architecture',
      topic: 'DDD, Clean Architecture & SOLID',
      spineColor: '#2c363f',
      accentColor: '#d4a373',
      height: 0.25,
      thickness: 0.046,
      summary:
        'Guiding principles for structuring multi-tenant fintech, CRM, and asset management systems with clear domain boundaries and maintainable .NET and Node.js services.',
      keyTakeaways: [
        'Keep core valuation and payment rules isolated from transport and UI adapters.',
        'Model explicit domain events for asynchronous webhook and SignalR updates.',
      ],
    },
    {
      id: 'book-ddia',
      title: 'Designing Data-Intensive Apps',
      author: 'Distributed Systems',
      topic: 'PostgreSQL, Redis & Reliability',
      spineColor: '#1f2937',
      accentColor: '#93c5fd',
      height: 0.245,
      thickness: 0.048,
      summary:
        'Trade-offs in replication, caching, transactional integrity, and migrating cloud workloads to resilient self-hosted PostgreSQL.',
      keyTakeaways: [
        'Use idempotency keys and transactional outboxes around payment webhooks.',
        'Pair PostgreSQL durability with Redis for low-latency session and CRM lookups.',
      ],
    },
    {
      id: 'book-devops',
      title: 'Continuous Delivery',
      author: 'CI/CD & Cloud Ops',
      topic: 'Blue-Green & Containerisation',
      spineColor: '#3a4f41',
      accentColor: '#e9edc9',
      height: 0.255,
      thickness: 0.044,
      summary:
        'Zero-downtime blue-green deployment practices on AWS, Docker/Kubernetes containerisation, and automated GitHub Actions & Jenkins pipelines.',
      keyTakeaways: [
        'Automate verification gates (Jest, Cypress, Playwright) before traffic cutover.',
        'Standardise Docker images across Nginx, Apache, and Linux targets.',
      ],
    },
    {
      id: 'book-security',
      title: 'Web Application Security',
      author: 'AppSec & Hardening',
      topic: 'SQLi, XSS & Observability',
      spineColor: '#7c3f2c',
      accentColor: '#f3e9dc',
      height: 0.235,
      thickness: 0.04,
      summary:
        'Defense-in-depth for financial platforms: parameterised queries, strict CSP/XSS sanitization, Sentry error tracking, and Grafana telemetry.',
      keyTakeaways: [
        'Enforce strict input validation at every API boundary.',
        'Monitor live production health with Sentry alerts and Grafana dashboards.',
      ],
    },
    {
      id: 'book-typescript',
      title: 'Effective TypeScript',
      author: 'Frontend & Full-Stack',
      topic: 'Type-Safe React & Node.js',
      spineColor: '#264653',
      accentColor: '#e9c46a',
      height: 0.225,
      thickness: 0.036,
      summary:
        'Leveraging discriminated unions, strict type boundaries, and shared contracts between React/Next.js frontends and Node.js APIs.',
      keyTakeaways: [
        'Eliminate runtime ambiguity in collaborative editors and real-time feeds.',
        'Enforce shared standards across mentored engineering cohorts.',
      ],
    },
    {
      id: 'book-testing',
      title: 'Test-Driven Development',
      author: 'Quality Engineering',
      topic: 'TDD, BDD, Jest & Playwright',
      spineColor: '#b5835a',
      accentColor: '#1e1e1e',
      height: 0.23,
      thickness: 0.035,
      summary:
        'Building confidence in high-frequency releases through automated unit, integration, and end-to-end test suites.',
      keyTakeaways: [
        'Mentored graduate cohorts to 80% TDD adoption with Jest and React Testing Library.',
        'Pair fast unit tests with Playwright end-to-end payment flows.',
      ],
    },
    {
      id: 'book-graphics',
      title: 'Real-Time Web Graphics',
      author: 'Spatial & Canvas Performance',
      topic: 'Rendering Speed & WebGL',
      spineColor: '#4a3b32',
      accentColor: '#d6ccc2',
      height: 0.24,
      thickness: 0.04,
      summary:
        'Optimising interactive editors and 3D spatial interfaces for smooth 60fps interaction and rapid page load times.',
      keyTakeaways: [
        'Minimise draw calls and batch geometry/textures carefully.',
        'Decouple high-frequency render loops from React reconciliation.',
      ],
    },
    {
      id: 'book-leadership',
      title: 'The Staff Engineer Path',
      author: 'Technical Leadership',
      topic: 'Mentoring & System Ownership',
      spineColor: '#373046',
      accentColor: '#cbd5e1',
      height: 0.25,
      thickness: 0.042,
      summary:
        'Translating business requirements into crisp technical execution, leading developers, and owning delivery end-to-end.',
      keyTakeaways: [
        'Pair hands-on architecture with constructive code reviews and mentoring.',
        'Measure engineering impact in reliability, latency, and cost savings.',
      ],
    },
  ] as StudioBook[],

  notebookEntries: [
    {
      id: 'note-systems',
      title: '01. Fintech & CRM Reliability Notes',
      dateLabel: 'Engineering Log · Olabode David',
      topic: 'Architecture & Scale',
      body: [
        'Payment and subscription systems demand deterministic state transitions: always verify Paystack webhook signatures, enforce idempotency keys, and persist audit trails in PostgreSQL.',
        'Migrating multi-tenant workloads from managed Azure tiers onto containerised Docker + self-hosted PostgreSQL cut recurring infrastructure cost significantly while preserving high availability.',
      ],
      sketchCaption: 'Fig 1. Selfcare Portal -> Paystack Webhook -> Redis Queue -> PostgreSQL.',
    },
    {
      id: 'note-performance',
      title: '02. Performance & Blue-Green Delivery',
      dateLabel: 'Engineering Log · Olabode David',
      topic: 'Cloud & Rendering',
      body: [
        'Optimising AWS (EC2, S3, RDS) caching layers alongside blue-green deployments reduced Channels TV page load times by 40% with zero-downtime rollouts.',
        'In browser-based collaborative graphic editors (Desygner), batching canvas/render updates and trimming bundle payloads improved rendering speed by 40%.',
      ],
      sketchCaption: 'Fig 2. Blue-Green AWS ALB Cutover & Collaborative CRDT Render Loop.',
    },
    {
      id: 'note-mentoring',
      title: '03. Engineering Leadership & TDD',
      dateLabel: 'Engineering Log · Olabode David',
      topic: 'Team & Craft',
      body: [
        'Leading developers works best when architectural decisions, code reviews, and automated tests (Jest, Cypress, Playwright) make the right path the easiest path.',
        'At Wema Bank / Delon Jobs, one-on-one mentoring in React, Redux, and Git helped 80% of trainees adopt TDD.',
      ],
      sketchCaption: 'Fig 3. Red-Green-Refactor loop + GitHub Actions PR gate.',
    },
  ] as NotebookEntry[],

  contact: {
    email: 'olaniyiolabode99@gmail.com',
    phone: '+234 815 943 2789',
    location: 'Lagos, Nigeria',
    linkedinLabel: 'linkedin.com/in/olaniyi-olabode',
    linkedinUrl: 'https://linkedin.com/in/olaniyi-olabode',
    githubLabel: 'github.com/Nierowheezy',
    githubUrl: 'https://github.com/Nierowheezy',
    websiteLabel: 'nieroexe.vercel.app',
    websiteUrl: 'https://nieroexe.vercel.app',
    note: 'Direct CV PDF attached on desk and downloadable from the CV Reader.',
  },

  agentDemoScript: [
    {
      agentName: 'Architect-01',
      task: 'Research',
      detail: 'Profiling PostgreSQL & Redis query latency on CRM backend',
      fileTarget: 'services/crm/subscriptionRepo.ts',
    },
    {
      agentName: 'Builder-02',
      task: 'Coding',
      detail: 'Implementing Paystack webhook idempotency & SignalR status hub',
      fileTarget: 'services/payments/paystackHandler.ts',
    },
    {
      agentName: 'Verifier-03',
      task: 'Testing',
      detail: 'Running Jest & Playwright end-to-end checkout test suite',
      fileTarget: 'tests/e2e/selfcare.spec.ts',
    },
    {
      agentName: 'Reviewer-04',
      task: 'Reviewing',
      detail: 'Auditing Clean Architecture boundaries & XSS/SQLi guards',
      fileTarget: 'src/core/domain/valuation.cs',
    },
    {
      agentName: 'Docs-05',
      task: 'Writing',
      detail: 'Updating deployment runbook for AWS blue-green release',
      fileTarget: 'docs/aws-blue-green.md',
    },
    {
      agentName: 'Release-06',
      task: 'Deploying',
      detail: 'Shipping Docker image via GitHub Actions to Linux cluster',
      fileTarget: '.github/workflows/deploy.yml',
    },
  ] as AgentScriptStep[],
};
