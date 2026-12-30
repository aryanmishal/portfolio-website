/**
 * DOM, formatting, clipboard, and feedback helpers.
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Only permit safe link protocols (http, https, mailto, relative, hash).
 */
export function safeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw || raw === '#') return '#';
  if (raw.startsWith('#') || raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (['https:', 'http:', 'mailto:'].includes(parsed.protocol)) {
      return raw;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function showToast(message, durationMs = 2600) {
  const region = document.getElementById('toastRegion');
  if (!region) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), 240);
  }, durationMs);
}

export async function copyText(text, successMessage = 'Copied to clipboard') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
    showToast(successMessage);
    return true;
  } catch {
    showToast('Copy failed. Please copy manually.');
    return false;
  }
}

import { glideToElement } from '../effects/spatialScroll.js';

export function smoothScrollTo(selector) {
  glideToElement(selector);
}
