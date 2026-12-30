import { escapeHtml, safeUrl } from '../utils/dom.js';

/**
 * Accessible Case-Study Drawer for inspecting projects in depth.
 */
export function createProjectDrawer() {
  const overlay = document.getElementById('projectDrawerOverlay');
  const drawer = document.getElementById('projectDrawer');
  const codeEl = document.getElementById('drawerCode');
  const bodyEl = document.getElementById('drawerBody');
  const closeBtn = document.getElementById('closeDrawerBtn');

  let lastTrigger = null;

  function open(project, triggerEl = null) {
    if (!overlay || !drawer || !bodyEl || !project) return;
    lastTrigger = triggerEl || document.activeElement;

    if (codeEl) {
      codeEl.textContent = `${project.code || 'SYS'} · ${project.category} · ${project.year}`;
    }

    const metricsHtml =
      project.metrics && project.metrics.length
        ? `<div class="drawer-metrics">
            ${project.metrics
              .map(
                (m) => `
                <div class="drawer-metric">
                  <span class="drawer-metric__val">${escapeHtml(m.value)}</span>
                  <span class="drawer-metric__lbl">${escapeHtml(m.label)}</span>
                </div>`
              )
              .join('')}
          </div>`
        : '';

    const outcomesHtml = (project.outcomes || [])
      .map((o) => `<li>${escapeHtml(o)}</li>`)
      .join('');

    const techHtml = (project.tech || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join('');

    const liveHref = safeUrl(project.liveUrl);
    const repoHref = safeUrl(project.repoUrl);

    bodyEl.innerHTML = `
      <div>
        <h3 class="drawer__title" id="drawerTitle">${escapeHtml(project.title)}</h3>
        <p class="drawer__subtitle">${escapeHtml(project.summary)}</p>
      </div>

      ${metricsHtml}

      <div class="drawer-section">
        <h4>Problem &amp; Context</h4>
        <p>${escapeHtml(project.problem || 'Problem statement placeholder.')}</p>
      </div>

      <div class="drawer-section">
        <h4>Architecture &amp; Approach</h4>
        <p>${escapeHtml(project.approach || 'Technical approach placeholder.')}</p>
      </div>

      <div class="drawer-section">
        <h4>Outcomes</h4>
        <ul class="clean-list">${outcomesHtml}</ul>
      </div>

      <div class="drawer-section">
        <h4>Stack &amp; Disciplines</h4>
        <div class="tag-row">${techHtml}</div>
      </div>

      <div class="drawer-actions">
        ${
          liveHref !== '#'
            ? `<a href="${escapeHtml(liveHref)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Launch Live ↗</a>`
            : `<span class="preview-chip">Live Link Slot Ready</span>`
        }
        ${
          repoHref !== '#'
            ? `<a href="${escapeHtml(repoHref)}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">View Source ↗</a>`
            : `<span class="preview-chip">Repository Slot Ready</span>`
        }
      </div>
    `;

    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    drawer.focus({ preventScroll: true });
  }

  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  closeBtn?.addEventListener('click', close);
  overlay?.querySelector('[data-close-drawer]')?.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && !overlay.hidden) {
      close();
    }
  });

  return { open, close };
}
