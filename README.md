# DESKSPACE — Interactive 3D Developer Studio

An immersive, fully interactive 3D developer workspace and architectural portfolio built with **Three.js**, **React Three Fiber**, **Rapier physics**, **Zustand**, **Tailwind CSS v4**, and **Vite**.

Explore a photorealistic 3D developer studio featuring a 49" curved ultrawide monitor, 65% mechanical keyboard with RGB lighting, Nigerian live radio, an interactive VS Code-style editor, printed CV reader, bookshelf, and Lagos UTC+1 wall clock — all rendered in real-time in the browser.

## Live Demo

Visit the deployed site: **[https://deskspace-portfolio.vercel.app](https://deskspace-portfolio.vercel.app)**

## Features

### 3D Studio Environment
- **Procedural 3D room** — Oak floor, plaster walls, motorised Venetian blinds, architectural skyline, courtyard plants, and terrace
- **49" curved ultrawide monitor** — Live-rendered developer OS with terminal, code editor, and project browser
- **27" vertical secondary monitor** — System telemetry and simulated AI agent activity stream
- **65% CNC mechanical keyboard** — Individually modeled keycaps with RGB switch plate, underglow, and per-key RGB wave lighting
- **Developer character** — Articulated procedural rig with poses (typing, mouse, looking, leaning, stretching, drinking, standing, break, sitting), blink animation, desk clearance constraints, and custom GLB upload slot
- **Ergonomic studio chair** — Swivel, recline, sit/stand cycle with pneumatic base and casters
- **Rapier physics** — Brass fidget cube, steel dodecahedron paperweight, and rolling floor sphere with room-bound collision
- **Dynamic lighting** — Time-of-day presets (morning, afternoon, sunset, night), weather (clear, cloudy, rain), fog, sky dome with drifting clouds, ceiling lights, and desk lamp

### Interactive Workspaces
- **Portfolio monitor** — 49+ shipped projects across Fintech, AI Developer Tools, Web Apps & Civic, and Open Source & UI with stack tags, live URLs, and GitHub links
- **VS Code Code Editor** — CodeMirror 6-powered editor with Markdown preview, syntax highlighting, line numbers, search, format, run inspector, terminal, command palette, and split view
- **Printed CV reader** — Interactive CV and A4 print sheet for Olabode Olaniyi David with PDF download
- **Engineering notebook** — Studio notes on architecture, performance, and mentoring
- **Tech library** — Clickable books on DDD, data-intensive apps, CI/CD, security, TypeScript, testing, and graphics
- **Smartphone** — Contact, notifications, and quick links
- **Nigeria Radio** — Live Nigerian FM station player (Cool FM, Wazobia, Rhythm FM, Nigeria Info, and 25+ more) with procedural spectrum visualizer and regional filtering

### Controls
- **Orbit / First-Person / Cinematic** camera modes with smooth transitions
- **H** key — Hide/show all HUD controls
- **F11** — Toggle fullscreen on the portfolio monitor
- **WASD / Arrows** — Walk in first-person mode
- **Q / E** — Turn left/right in first-person mode
- Click desk objects (CV, notebook, phone, SSD, mug, mouse) to interact
- Drag desk objects to reposition them on the desk mat

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| 3D | Three.js, @react-three/fiber, @react-three/drei, @react-three/rapier |
| State | Zustand |
| Typography | DM Sans, JetBrains Mono, Plus Jakarta Sans (Google Fonts) |
| Icons | Lucide React |
| Animations | Framer Motion |
| Audio | Web Audio API (procedural synthesizer — key clicks, switch clicks, rain, city ambience, bird chirps) |
| Editor | CodeMirror 6 |

## Project Structure

```
deskspace/
├── index.html              # Entry HTML with SEO metadata and Open Graph tags
├── vite.config.ts          # Vite config with Tailwind, React, SEO origin injection
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies and scripts
├── .env.example            # Example environment variables
├── metadata.json           # App metadata
├── public/
│   ├── assets/
│   │   ├── images/         # Studio wall art, brand icons, OG image
│   │   └── cv/             # CV PDF (add your PDF here)
│   ├── favicon.svg
│   ├── icon-512.png
│   ├── apple-touch-icon.png
│   ├── og-image.jpg
│   └── site.webmanifest
└── src/
    ├── main.tsx            # React entry point
    ├── index.css           # Tailwind imports and base styles
    ├── App.tsx             # Root app component
    ├── config/
    │   └── portfolioConfig.ts  # Central portfolio data (projects, skills, experience, CV URL)
    ├── store/
    │   └── useStudioStore.ts   # Zustand state (camera, character, radio, terminal, agent stream)
    ├── three/
    │   └── proceduralTextures.ts  # Canvas-generated textures (wood, felt, plaster, CV sheet, name portrait, head skin, clock face, monitor screens)
    ├── components/
    │   ├── scene/
    │   │   ├── StudioCanvas.tsx       # Three.js Canvas + error boundary + ambient audio sync
    │   │   ├── StudioRoom.tsx         # Room geometry, walls, window, blinds, bookshelf, wall art, clock
    │   │   ├── DeveloperWorkstation.tsx  # Desk, monitors, keyboard, mouse, props, drawers, speakers, lamp
    │   │   ├── DeveloperCharacter.tsx  # Procedural character rig with poses and custom GLB support
    │   │   ├── ErgonomicChair.tsx     # Studio chair with swivel/recline
    │   │   ├── CameraRig.tsx          # Orbit / first-person / cinematic camera controller
    │   │   ├── FirstPersonControls.tsx # WASD walk + pointer lock + drag-look fallback
    │   │   ├── StudioLighting.tsx     # Time-of-day lighting, sky dome, fog, point lights
    │   │   ├── PhysicsProps.tsx       # Rapier rigid-body physics props
    │   │   ├── roomBounds.ts          # Room dimension and collision bounds
    │   │   └── useCameraController.ts # Camera mode and cinematic waypoint logic
    │   ├── ui/
    │   │   ├── StudioHUD.tsx          # Heads-up display with environment, studio, portfolio drawers
    │   │   ├── MainMonitorOS.tsx      # 49" monitor OS with projects, skills, IDE, contact
    │   │   ├── CodeEditorModal.tsx    # VS Code-style CodeMirror editor workspace
    │   │   ├── DeskObjectModals.tsx   # CV reader, notebook, books, about, phone modals
    │   │   ├── SecondaryMonitorConsole.tsx # Telemetry + simulated agent activity
    │   │   ├── OSBootLoader.tsx       # macOS/Windows/Linux boot sequence overlay
    │   │   └── NigeriaRadioWidget.tsx # Draggable radio player with station directory
    │   ├── audio/
    │   │   ├── NigeriaRadioEngine.tsx # Persistent headless audio engine for radio streams
    │   │   ├── nigeriaRadio.ts        # Curated Nigerian radio station directory (30+ stations)
    │   │   └── studioAudio.ts         # Procedural Web Audio synthesizer
    └── assets/
        └── images/                    # Source image assets
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun** 1.0+)
- A modern browser with WebGL2 support

### Install Dependencies

```bash
# Using npm
npm install

# Or using bun
bun install
```

### Run Locally

```bash
# Using npm
npm run dev

# Or using bun
bun run dev
```

The app will be available at `http://localhost:3000` (or the next available port).

### Build for Production

```bash
# Using npm
npm run build

# Or using bun
bun run build
```

The production build is output to the `dist/` directory.

### Preview Production Build

```bash
# Using npm
npm run preview

# Or using bun
bun run preview
```

### Type Check / Lint

```bash
# Using npm
npm run lint

# Or using bun
bun run lint
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
APP_URL=https://your-deployed-domain.vercel.app
```

`APP_URL` is used for self-referential links, canonical URLs, and Open Graph metadata. On Vercel, this is automatically resolved from `VERCEL_URL` or `VERCEL_PROJECT_PRODUCTION_URL`.

## Deployment

### Vercel (Recommended)

1. Push this repository to GitHub
2. Connect your GitHub repo to [Vercel](https://vercel.com)
3. Import the project — Vercel auto-detects Vite and configures the build
4. Set the `APP_URL` environment variable to your Vercel domain (optional)
5. Deploy

```bash
# Or deploy via CLI
npx vercel
```

### Manual Deploy

Build the project and serve the `dist/` folder with any static host:

```bash
npm run build
# Serve dist/ with nginx, Apache, Netlify Drop, Cloudflare Pages, etc.
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `dev` | Start development server on port 3000 |
| `build` | Build for production (outputs to `dist/`) |
| `preview` | Preview the production build locally |
| `lint` | TypeScript type check (`tsc --noEmit`) |

## Portfolio Data

All portfolio content (projects, skills, experience, education, books, notebook entries, contact info) is centralized in `src/config/portfolioConfig.ts`. Edit this file to customize the portfolio for your own use.

## License

This project is a personal portfolio. Feel free to use it as a reference or template for your own developer portfolio.

## Contact

**Olabode Olaniyi David** — Software Engineer  
📧 [olaniyiolabode99@gmail.com](mailto:olaniyiolabode99@gmail.com)  
📱 +234 815 943 2789  
📍 Lagos, Nigeria  
🐙 [github.com/Nierowheezy](https://github.com/Nierowheezy)  
💼 [linkedin.com/in/olaniyi-olabode](https://linkedin.com/in/olaniyi-olabode)  
🌐 [nieroexe.vercel.app](https://nieroexe.vercel.app)
