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

// GET /api/health - Verify backend status
router.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'aryanmishal.com API',
    platform: process.env.VERCEL ? 'vercel' : 'node',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// GET /api/profile - Return profile, skills, and social links
router.get('/profile', (req, res) => {
  res.json({
    ok: true,
    data: portfolioData.profile
  });
});

// GET /api/projects - Return projects with optional ?category= filter
router.get('/projects', (req, res) => {
  const { category } = req.query;
  let projects = portfolioData.projects;

  if (category && category.toLowerCase() !== 'all') {
    projects = projects.filter(
      (project) => project.category.toLowerCase() === category.toLowerCase()
    );
  }

  const categories = ['All', ...new Set(portfolioData.projects.map((p) => p.category))];

  res.json({
    ok: true,
    categories,
    count: projects.length,
    data: projects
  });
});

// POST /api/contact - Validate and save contact messages
router.post('/contact', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const message = String(req.body.message || '').trim();

    if (!name || name.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter your name (at least 2 characters).' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    }

    if (!message || message.length < 10) {
      return res.status(400).json({ ok: false, error: 'Please enter a message (at least 10 characters).' });
    }

    await fs.mkdir(DATA_DIR, { recursive: true });

    let existing = [];
    try {
      const raw = await fs.readFile(MESSAGES_FILE, 'utf8');
      existing = JSON.parse(raw);
      if (!Array.isArray(existing)) existing = [];
    } catch (readErr) {
      if (readErr.code !== 'ENOENT') throw readErr;
    }

    const entry = {
      id: `msg_${Date.now()}`,
      name,
      email,
      message,
      receivedAt: new Date().toISOString()
    };

    existing.push(entry);
    await fs.writeFile(MESSAGES_FILE, JSON.stringify(existing, null, 2), 'utf8');
    console.log('Contact message received:', { id: entry.id, name, email });

    return res.status(201).json({
      ok: true,
      message: 'Thanks for reaching out! Your message has been received.',
      id: entry.id
    });
  } catch (err) {
    console.error('Error saving contact message:', err);
    return res.status(500).json({
      ok: false,
      error: 'Could not save your message right now. Please try again later.'
    });
  }
});

module.exports = router;
