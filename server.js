require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const apiRoutes = require('./src/routes/api');
const { readSiteConfig } = require('./src/utils/siteConfig');

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');
const maintenanceTemplatePath = path.join(publicDir, 'maintenance.html');

const MAINTENANCE_ALLOWED_PATHS = new Set([
  '/css/tokens.css',
  '/css/maintenance.css',
  '/api/health'
]);

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderMaintenancePage(config) {
  const info = config.maintenance || {};
  const template = fs.readFileSync(maintenanceTemplatePath, 'utf8');
  return template
    .replaceAll('{{BADGE}}', escapeHtml(info.badge || 'Be Right Back'))
    .replaceAll('{{TITLE}}', escapeHtml(info.title || 'Refining what comes next.'))
    .replaceAll(
      '{{MESSAGE}}',
      escapeHtml(
        info.message ||
          'This site is temporarily offline while updates are underway. Please check back shortly.'
      )
    )
    .replaceAll('{{EMAIL}}', escapeHtml(info.contactEmail || 'hello@aryanmishal.com'));
}

// Security headers without extra dependencies
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Server-side maintenance mode gate controlled by resources/config.json
app.use((req, res, next) => {
  const config = readSiteConfig();
  req.siteConfig = config;

  if (!config.underMaintenance) {
    return next();
  }

  if (MAINTENANCE_ALLOWED_PATHS.has(req.path)) {
    return next();
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Retry-After', '3600');

  if (req.path.startsWith('/api/')) {
    return res.status(503).json({
      ok: false,
      maintenance: true,
      error: 'Site is currently under maintenance. Please check back soon.'
    });
  }

  try {
    const html = renderMaintenancePage(config);
    return res.status(503).type('html').send(html);
  } catch (err) {
    console.error('Failed to render maintenance page:', err);
    return res
      .status(503)
      .type('text')
      .send('Be right back. Site is currently under maintenance.');
  }
});

// Parse incoming JSON and URL-encoded payloads
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Mount REST API routes
app.use('/api', apiRoutes);

// Serve static frontend assets
app.use(
  express.static(publicDir, {
    extensions: ['html'],
    maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0
  })
);

// Return JSON 404 for unknown API paths
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: 'API endpoint not found' });
});

// Fallback to index.html for non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    ok: false,
    error: 'Internal server error'
  });
});

// Start local server when run directly; on Vercel the exported app runs serverlessly
if (require.main === module) {
  app.listen(PORT, () => {
    const config = readSiteConfig();
    console.log(
      `aryanmishal.com running on http://localhost:${PORT}${
        config.underMaintenance ? ' [MAINTENANCE MODE]' : ''
      }`
    );
  });
}

module.exports = app;
