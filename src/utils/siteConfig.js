const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'resources', 'config.json');

const DEFAULT_CONFIG = {
  underMaintenance: false,
  maintenance: {
    badge: 'Be Right Back',
    title: 'Refining what comes next.',
    message: 'This site is temporarily offline while updates are underway. Please check back shortly.',
    contactEmail: 'hello@aryanmishal.com'
  }
};

/**
 * Reads runtime site configuration from resources/config.json.
 * Falls back safely to DEFAULT_CONFIG if the file is missing or malformed.
 */
function readSiteConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      underMaintenance: Boolean(parsed.underMaintenance),
      maintenance: {
        ...DEFAULT_CONFIG.maintenance,
        ...(parsed.maintenance && typeof parsed.maintenance === 'object' ? parsed.maintenance : {})
      }
    };
  } catch (err) {
    console.warn('Could not read resources/config.json, using defaults:', err.message);
    return DEFAULT_CONFIG;
  }
}

module.exports = { readSiteConfig, CONFIG_PATH };
