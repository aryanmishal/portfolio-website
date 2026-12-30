const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'resources', 'config.json');
const LOCAL_CONFIG_PATH = path.join(__dirname, '..', '..', 'resources', 'config.local.json');

const DEFAULT_CONFIG = {
  underMaintenance: false,
  maintenance: {
    badge: 'Be Right Back',
    title: 'Refining what comes next.',
    message: 'This site is temporarily offline while updates are underway. Please check back shortly.',
    contactEmail: 'hello@aryanmishal.com'
  }
};

function readJsonIfExists(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Could not read ${path.basename(filePath)}:`, err.message);
    return null;
  }
}

/**
 * Reads runtime site configuration from resources/config.json and merges
 * optional gitignored overrides from resources/config.local.json.
 */
function readSiteConfig() {
  const base = readJsonIfExists(CONFIG_PATH) || {};
  const local = readJsonIfExists(LOCAL_CONFIG_PATH) || {};

  return {
    underMaintenance: Boolean(
      local.underMaintenance !== undefined
        ? local.underMaintenance
        : base.underMaintenance !== undefined
          ? base.underMaintenance
          : DEFAULT_CONFIG.underMaintenance
    ),
    maintenance: {
      ...DEFAULT_CONFIG.maintenance,
      ...(base.maintenance && typeof base.maintenance === 'object' ? base.maintenance : {}),
      ...(local.maintenance && typeof local.maintenance === 'object' ? local.maintenance : {})
    }
  };
}

module.exports = { readSiteConfig, CONFIG_PATH, LOCAL_CONFIG_PATH };
