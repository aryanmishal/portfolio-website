import { fetchDossier, fetchHealth } from './api.js';
import { initSpatialField } from './effects/canvasField.js';
import { initMotion } from './effects/motion.js';
import { renderOrbitConsole } from './components/orbitCard.js';
import { renderAllSections } from './components/sections.js';
import { createProjectDrawer } from './components/drawer.js';
import { createCommandPalette } from './components/commandPalette.js';
import { initContactForm } from './components/contactForm.js';
import { copyText, showToast, smoothScrollTo } from './utils/dom.js';

function initSmoothAnchors() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    smoothScrollTo(href);
  });
}

function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme, announce = false) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#F4F6F9' : '#05070B');
    }
    try {
      localStorage.setItem('dossier-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
    if (announce) {
      showToast(theme === 'light' ? 'Alabaster mode' : 'Obsidian mode');
    }
  };

  const toggle = () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark', true);
  };

  toggleBtn?.addEventListener('click', toggle);
  return { toggle };
}

async function hydrateHealthBadge() {
  const badge = document.getElementById('apiHealthBadge');
  const text = document.getElementById('apiHealthText');
  if (!badge || !text) return;

  try {
    const health = await fetchHealth();
    if (health.ok) {
      badge.classList.add('is-online');
      text.textContent = 'System Online';
    } else {
      text.textContent = 'Degraded';
    }
  } catch {
    text.textContent = 'Offline Mode';
  }
}

async function bootstrap() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initSmoothAnchors();
  initSpatialField();
  initMotion();
  initContactForm();

  const { toggle: toggleTheme } = initThemeToggle();
  const drawer = createProjectDrawer();

  document.getElementById('shareLinkBtn')?.addEventListener('click', () => {
    copyText(window.location.href, 'Shareable dossier link copied');
  });

  document.getElementById('printDossierBtn')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('copyEmailBtn')?.addEventListener('click', () => {
    const email = document.getElementById('directEmail')?.textContent?.trim() || 'hello@aryanmishal.com';
    copyText(email, 'Email address copied');
  });

  hydrateHealthBadge();

  try {
    const dossier = await fetchDossier();
    renderAllSections(dossier, { onOpenProject: (project, el) => drawer.open(project, el) });
    renderOrbitConsole(dossier);

    const palette = createCommandPalette({
      dossier,
      onOpenProject: (project) => drawer.open(project),
      onToggleTheme: toggleTheme
    });

    document.getElementById('openCommandBtn')?.addEventListener('click', () => palette.open());
    document.getElementById('heroCommandBtn')?.addEventListener('click', () => palette.open());
  } catch (err) {
    console.error('Failed to load dossier:', err);
    showToast('Could not load dossier from API');
  }
}

bootstrap();
