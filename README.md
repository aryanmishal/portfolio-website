# aryanmishal.com — Full-Stack Portfolio Framework

A clean, production-ready **Node.js + Express** backend and responsive frontend starter built for **Hostinger Premium Web Hosting**.

## Project Structure

```text
portfolio-website/
├── server.js                 # Express server entry point (uses process.env.PORT)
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

### Environment Variables

Create a local `.env` file (or configure these in Hostinger hPanel):

```env
PORT=3000
NODE_ENV=production
# Optional later when adding Hostinger MySQL:
# DATABASE_URL=mysql://user:password@127.0.0.1:3306/database_name
```

## API Endpoints

- `GET /api/health` — Server status and uptime check
- `GET /api/profile` — Profile bio, skills, and social links
- `GET /api/projects` — Projects list (supports `?category=Full-Stack`, `Backend`, or `Frontend`)
- `POST /api/contact` — Validates and stores contact form submissions in `data/messages.json`

## Deploy to Hostinger (aryanmishal.com)

1. Push this repository to GitHub.
2. In Hostinger hPanel, go to **Websites → Add Website → Push your code, we host it** (or **Web app**).
3. Select **aryanmishal.com** (or a temporary domain first to test).
4. Click **Connect with GitHub** and select this repository.
5. Confirm the auto-detected Node.js settings:
   - **Runtime:** Node.js (v20 or v22)
   - **Entry file / Start command:** `server.js` / `npm start`
6. Click **Deploy**. Future pushes to GitHub redeploy automatically.
