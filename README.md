# aryanmishal.com · Living Dossier

A minimalist, futuristic **living resume & personal dossier** powered by a zero-build **Node.js + Express** backend and modular ES-module frontend. Designed to deploy cleanly to **Vercel** and update completely from a single data file.

## Design & Features

- **Obsidian & Alabaster Themes**: Deep spatial obsidian glass (default) with a crisp architectural light mode toggle (`data-theme` persisted in `localStorage`).
- **Interactive Spatial Canvas**: Lightweight drifting node-lattice background with subtle pointer parallax that adapts to the active theme and respects `prefers-reduced-motion`.
- **Orbital Identity Console**: Interactive SVG radar map in the hero allowing instant jumps to Career, Education, Work, Honors, and Skills.
- **Kinetic Career Timeline**: Scroll-responsive timeline rail with expandable role details, metrics, and highlights.
- **Case-Study Drawer**: Clicking any project opens a keyboard-accessible glass drawer with problem, architecture, outcomes, metrics, and links.
- **Recognition Ledger & Capability Matrix**: Filterable honors ledger and tabbed competency matrix with depth calibration.
- **Command Palette (`Ctrl+K` / `⌘K`)**: Instant navigation, case-study search, link/email copy, theme switch, PDF export, and raw JSON inspection.
- **One-Page PDF Print Mode**: Built-in `@media print` stylesheet turns browser print (`Ctrl+P` or the print button) into a clean resume PDF.

## Project Structure

```text
portfolio-website/
├── server.js                      # Express app entry point + security headers
├── api/index.js                   # Vercel serverless export
├── vercel.json                    # Vercel API rewrite config
├── src/
│   ├── data/portfolioData.js      # SINGLE SOURCE OF TRUTH for all content
│   └── routes/api.js              # REST API endpoints
└── public/
    ├── index.html                 # Semantic HTML5 shell
    ├── css/
    │   ├── tokens.css             # Obsidian & Alabaster design tokens
    │   ├── base.css               # Reset, ambient layers, motion, print mode
    │   ├── layout.css             # HUD header, hero, sections, floating dock
    │   └── components.css         # Cards, orbit, timeline, ledger, drawer, ⌘K
    └── js/
        ├── main.js                # App bootstrap & theme/clock wiring
        ├── api.js                 # Fetch wrapper
        ├── utils/dom.js           # Safe escaping, URL checks, toast, clipboard
        ├── effects/
        │   ├── canvasField.js     # Ambient spatial lattice canvas
        │   └── motion.js          # Reveals, spotlight cards, rail & dock spy
        └── components/
            ├── orbitCard.js       # Hero orbital SVG index
            ├── sections.js        # Dynamic section renderers
            ├── drawer.js          # Project case-study drawer
            ├── commandPalette.js  # Keyboard-first ⌘K hub
            └── contactForm.js     # Contact form validation & submission
```

## Maintenance Mode

Toggle `underMaintenance` in **`resources/config.json`** (`true` or `false`) for production. For local testing without touching the tracked config, create a gitignored **`resources/config.local.json`** (e.g. `{ "underMaintenance": false }`). It automatically overrides `config.json`. When maintenance mode is active, the Express server blocks all portfolio pages, JS assets, and API routes (except `/api/health`) with HTTP `503` and serves `public/maintenance.html`.

## Updating Content

Edit **`src/data/portfolioData.js`**. Every chapter on the website (`profile`, `experience`, `education`, `projects`, `achievements`, `capabilities`, and `highlights`) renders automatically from that single file.

## Run Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## API Endpoints

- `GET /api/health`: Server status, version, platform, and uptime
- `GET /api/dossier`: Complete living-resume payload in one request
- `GET /api/profile`: Identity, pillars, snapshot, and social links
- `GET /api/experience`: Career timeline
- `GET /api/education`: Academic history
- `GET /api/projects`: Projects (supports `?category=`)
- `GET /api/achievements`: Recognition ledger (supports `?category=`)
- `GET /api/capabilities`: Categorized skill matrix
- `POST /api/contact`: Validates and saves contact submissions
