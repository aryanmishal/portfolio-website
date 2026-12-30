const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const express = require('express');
const portfolioData = require('../data/portfolioData');

const router = express.Router();

// On Vercel's read-only filesystem, use /tmp for temporary storage.
// For permanent production storage, connect a managed database (e.g. Supabase or Neon).
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'portfolio-data')
  : path.join(__dirname, '..', '..', 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeString(value, maxLength = 2000) {
  return String(value ?? '')
    .trim()
    .slice(0, maxLength);
}

// GET /api/health - Verify backend status
router.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'aryanmishal.com API',
    version: portfolioData.meta.version,
    maintenance: Boolean(req.siteConfig?.underMaintenance),
    platform: process.env.VERCEL ? 'vercel' : 'node',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// GET /api/dossier - Complete living-resume payload in one request
router.get('/dossier', (req, res) => {
  res.json({
    ok: true,
    data: portfolioData
  });
});

// GET /api/profile - Return identity, pillars, snapshot, and social links
router.get('/profile', (req, res) => {
  res.json({
    ok: true,
    data: portfolioData.profile
  });
});

// GET /api/experience - Return career timeline
router.get('/experience', (req, res) => {
  res.json({
    ok: true,
    count: portfolioData.experience.length,
    data: portfolioData.experience
  });
});

// GET /api/education - Return academic history
router.get('/education', (req, res) => {
  res.json({
    ok: true,
    count: portfolioData.education.length,
    data: portfolioData.education
  });
});

// GET /api/projects - Return projects with optional ?category= filter
router.get('/projects', (req, res) => {
  const { category } = req.query;
  let projects = portfolioData.projects;

  if (category && String(category).toLowerCase() !== 'all') {
    const target = String(category).toLowerCase();
    projects = projects.filter((project) => project.category.toLowerCase() === target);
  }

  const categories = ['All', ...new Set(portfolioData.projects.map((p) => p.category))];

  res.json({
    ok: true,
    categories,
    count: projects.length,
    data: projects
  });
});

// GET /api/achievements - Return recognition ledger with optional ?category= filter
router.get('/achievements', (req, res) => {
  const { category } = req.query;
  let items = portfolioData.achievements;

  if (category && String(category).toLowerCase() !== 'all') {
    const target = String(category).toLowerCase();
    items = items.filter((item) => item.category.toLowerCase() === target);
  }

  const categories = ['All', ...new Set(portfolioData.achievements.map((a) => a.category))];

  res.json({
    ok: true,
    categories,
    count: items.length,
    data: items
  });
});

// GET /api/capabilities - Return categorized competency matrix
router.get('/capabilities', (req, res) => {
  res.json({
    ok: true,
    data: portfolioData.capabilities
  });
});

// POST /api/contact - Validate and persist contact messages
router.post('/contact', async (req, res) => {
  try {
    const name = sanitizeString(req.body.name, 120);
    const email = sanitizeString(req.body.email, 180);
    const subject = sanitizeString(req.body.subject, 160);
    const message = sanitizeString(req.body.message, 4000);

    if (name.length < 2) {
      return res.status(400).json({
        ok: false,
        error: 'Please enter your name (at least 2 characters).'
      });
    }

    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({
        ok: false,
        error: 'Please enter a valid email address.'
      });
    }

    if (message.length < 10) {
      return res.status(400).json({
        ok: false,
        error: 'Please enter a message (at least 10 characters).'
      });
    }

    await fs.mkdir(DATA_DIR, { recursive: true });

    let existing = [];
    try {
      const raw = await fs.readFile(MESSAGES_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      existing = Array.isArray(parsed) ? parsed : [];
    } catch (readErr) {
      if (readErr.code !== 'ENOENT') throw readErr;
    }

    const entry = {
      id: `msg_${Date.now()}`,
      name,
      email,
      subject: subject || 'General Inquiry',
      message,
      receivedAt: new Date().toISOString()
    };

    existing.push(entry);
    await fs.writeFile(MESSAGES_FILE, JSON.stringify(existing, null, 2), 'utf8');

    return res.status(201).json({
      ok: true,
      message: 'Message received. Thanks for reaching out. I will respond soon.',
      id: entry.id
    });
  } catch (err) {
    console.error('Error saving contact message:', err);
    return res.status(500).json({
      ok: false,
      error: 'Could not transmit your message right now. Please try again later.'
    });
  }
});

module.exports = router;
