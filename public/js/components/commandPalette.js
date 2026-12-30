import { copyText, escapeHtml, smoothScrollTo } from '../utils/dom.js';

/**
 * Keyboard-first Command Palette (Ctrl+K / ⌘K).
 */
export function createCommandPalette({ dossier, onOpenProject, onToggleTheme }) {
  const overlay = document.getElementById('commandOverlay');
  const input = document.getElementById('commandInput');
  const listEl = document.getElementById('commandList');
  const shortcutLabel = document.getElementById('commandShortcutLabel');

  if (!overlay || !input || !listEl) {
    return { open: () => {}, close: () => {} };
  }

  const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  const shortcutText = isMac ? '⌘K' : 'Ctrl K';
  if (shortcutLabel) {
    shortcutLabel.textContent = shortcutText;
  }
  document.querySelectorAll('[data-shortcut-kbd]').forEach((el) => {
    el.textContent = shortcutText;
  });

  const commands = [
    { group: 'Navigate', label: 'Overview & Snapshot', hint: '01', action: () => smoothScrollTo('#overview') },
    { group: 'Navigate', label: 'Career Trajectory', hint: '02', action: () => smoothScrollTo('#career') },
    { group: 'Navigate', label: 'Education & Foundations', hint: '03', action: () => smoothScrollTo('#education') },
    { group: 'Navigate', label: 'Selected Work & Systems', hint: '04', action: () => smoothScrollTo('#projects') },
    { group: 'Navigate', label: 'Achievements & Milestones', hint: '05', action: () => smoothScrollTo('#achievements') },
    { group: 'Navigate', label: 'Capability Matrix', hint: '06', action: () => smoothScrollTo('#capabilities') },
    { group: 'Navigate', label: 'Beyond the Resume', hint: '07', action: () => smoothScrollTo('#highlights') },
    { group: 'Navigate', label: 'Signal & Connect', hint: '08', action: () => smoothScrollTo('#contact') },
    ...(dossier.projects || []).map((proj) => ({
      group: 'Case Studies',
      label: proj.title,
      hint: proj.code || proj.year,
      action: () => onOpenProject?.(proj)
    })),
    {
      group: 'Actions',
      label: 'Copy shareable link',
      hint: 'URL',
      action: () => copyText(window.location.href, 'Dossier link copied')
    },
    {
      group: 'Actions',
      label: `Copy email (${dossier.profile?.email || ''})`,
      hint: 'Mail',
      action: () => copyText(dossier.profile?.email || 'hello@aryanmishal.com', 'Email copied')
    },
    {
      group: 'Actions',
      label: 'Toggle Obsidian / Alabaster theme',
      hint: 'Theme',
      action: () => onToggleTheme?.()
    },
    {
      group: 'Actions',
      label: 'Export / Print PDF Dossier',
      hint: 'PDF',
      action: () => window.print()
    },
    {
      group: 'Actions',
      label: 'Inspect raw JSON dossier',
      hint: 'API',
      action: () => window.open('/api/dossier', '_blank', 'noopener')
    }
  ];

  let filtered = [...commands];
  let selectedIndex = 0;

  function render() {
    if (!filtered.length) {
      listEl.innerHTML = '<li class="command-empty">No matching chapters or actions.</li>';
      return;
    }

    const groups = [];
    const seen = new Set();
    filtered.forEach((item, flatIdx) => {
      if (!seen.has(item.group)) {
        seen.add(item.group);
        groups.push({ name: item.group, items: [] });
      }
      groups.find((g) => g.name === item.group).items.push({ ...item, flatIdx });
    });

    listEl.innerHTML = groups
      .map(
        (g) => `
        <li class="command-group-label" role="presentation">${escapeHtml(g.name)}</li>
        ${g.items
          .map(
            (item) => `
            <li role="option" aria-selected="${item.flatIdx === selectedIndex ? 'true' : 'false'}">
              <button
                type="button"
                class="command-item ${item.flatIdx === selectedIndex ? 'is-selected' : ''}"
                data-cmd-idx="${item.flatIdx}"
              >
                <span>${escapeHtml(item.label)}</span>
                <span class="command-item__hint">${escapeHtml(item.hint)}</span>
              </button>
            </li>`
          )
          .join('')}`
      )
      .join('');

    listEl.querySelectorAll('[data-cmd-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cmdIdx);
        execute(idx);
      });
    });

    listEl.querySelector('.command-item.is-selected')?.scrollIntoView({ block: 'nearest' });
  }

  function execute(idx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    close();
    cmd.action();
  }

  function filter(query) {
    const q = query.trim().toLowerCase();
    filtered = q
      ? commands.filter(
          (c) =>
            c.label.toLowerCase().includes(q) ||
            c.group.toLowerCase().includes(q) ||
            c.hint.toLowerCase().includes(q)
        )
      : [...commands];
    selectedIndex = 0;
    render();
  }

  function open() {
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    input.value = '';
    filter('');
    window.requestAnimationFrame(() => input.focus());
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  input.addEventListener('input', (e) => filter(e.target.value));

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length) {
        selectedIndex = (selectedIndex + 1) % filtered.length;
        render();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length) {
        selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
        render();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(selectedIndex);
    }
  });

  overlay.querySelector('[data-close-command]')?.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay.hidden) open();
      else close();
    } else if (e.key === 'Escape' && !overlay.hidden) {
      close();
    }
  });

  return { open, close };
}
