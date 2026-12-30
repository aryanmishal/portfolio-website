# aryanmishal.com — Full-Stack Portfolio Framework

A clean, production-ready **Node.js + Express** backend and responsive frontend starter configured for **free deployment on Vercel** (with automatic GitHub deploys and custom domain support for `aryanmishal.com`).

## Project Structure

```text
portfolio-website/
├── server.js                 # Express entry point (auto-detected by Vercel & runnable locally)
├── package.json              # Dependencies & start/dev scripts
├── .gitignore
├── src/
│   ├── data/
│   │   └── portfolioData.js  # Edit your bio, skills, projects, and social links here
│   └── routes/
│       └── api.js            # REST API: /api/health, /api/profile, /api/projects, /api/contact
└── public/
    ├── index.html            # Responsive semantic frontend
    ├── styles.css            # Modern dark editorial UI
    └── app.js                # Dynamic API integration & contact form handler
```

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## API Endpoints

- `GET /api/health` — Server status, platform, and uptime check
- `GET /api/profile` — Profile bio, skills, and social links
- `GET /api/projects` — Projects list (supports `?category=Full-Stack`, `Backend`, or `Frontend`)
- `POST /api/contact` — Validates contact form submissions (uses `data/messages.json` locally and `/tmp` on Vercel; connect Supabase or Neon for persistent database storage)

## Deploy for Free on Vercel (`aryanmishal.com`)

1. Push all files to the `main` branch of `aryanmishal/portfolio-website` on GitHub.
2. Sign in to [Vercel](https://vercel.com) with GitHub and click **Add New → Project**.
3. Import **`aryanmishal/portfolio-website`** (Vercel auto-detects Express from `server.js`—no build command needed) and click **Deploy**.
4. Open your project's **Settings → Domains**, click **Add Existing**, and enter `aryanmishal.com`.
5. Copy the `A` record (for `@`) and `CNAME` record (for `www`) shown in Vercel into Hostinger's **Domains → aryanmishal.com → DNS / Nameservers** (leaving your `MX` and `TXT` email records untouched).
