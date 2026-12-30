import { escapeHtml, safeUrl } from '../utils/dom.js';

const LEVEL_WIDTH = {
  core: 92,
  proficient: 72,
  exploring: 44
};

const LEVEL_LABEL = {
  core: 'Core',
  proficient: 'Proficient',
  exploring: 'Exploring'
};

/**
 * Hydrates all content sections from the single-source dossier payload.
 */
export function renderAllSections(dossier, { onOpenProject }) {
  renderHeroAndMeta(dossier);
  renderOverview(dossier.profile);
  renderExperience(dossier.experience);
  renderEducation(dossier.education);
  renderProjects(dossier.projects, onOpenProject);
  renderAchievements(dossier.achievements);
  renderCapabilities(dossier.capabilities);
  renderHighlights(dossier.highlights);
  renderContactChannels(dossier.profile);
}

function renderHeroAndMeta(dossier) {
  const { meta, profile } = dossier;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  if (profile?.name) {
    document.title = `${profile.name} · Living Dossier`;
  }

  setText('dossierCode', meta?.dossierCode || 'Personal Dossier');
  setText('designModeLabel', meta?.designModeLabel || 'Design Preview');
  setText('heroName', profile?.name);
  setText('heroRole', profile?.role);
  setText('heroHeadline', profile?.headline);
  setText('heroTagline', profile?.tagline);
  setText('footerName', profile?.name);
  setText('footerMeta', profile?.domain);
}

function renderOverview(profile = {}) {
  const narrativeEl = document.getElementById('aboutNarrative');
  const snapshotEl = document.getElementById('snapshotList');
  const pillarsEl = document.getElementById('pillarsGrid');

  if (narrativeEl) {
    narrativeEl.innerHTML = (profile.about || [])
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join('');
  }

  if (snapshotEl) {
    snapshotEl.innerHTML = (profile.snapshot || [])
      .map(
        (item) => `
        <div class="snapshot-row">
          <dt>${escapeHtml(item.label)}</dt>
          <dd>${escapeHtml(item.value)}</dd>
        </div>`
      )
      .join('');
  }

  if (pillarsEl) {
    pillarsEl.innerHTML = (profile.pillars || [])
      .map(
        (pillar) => `
        <article class="glass-panel spotlight-card pillar-card">
          <span class="pillar-card__index">${escapeHtml(pillar.index)}</span>
          <h3 class="pillar-card__title">${escapeHtml(pillar.title)}</h3>
          <p class="pillar-card__desc">${escapeHtml(pillar.description)}</p>
        </article>`
      )
      .join('');
  }
}

function renderExperience(experience = []) {
  const listEl = document.getElementById('experienceList');
  const toggleAllBtn = document.getElementById('toggleAllExpBtn');
  if (!listEl) return;

  listEl.innerHTML = experience
    .map((item, idx) => {
      const isOpen = idx === 0;
      const metricsHtml =
        item.metrics && item.metrics.length
          ? `<div class="exp-metrics">
              ${item.metrics
                .map(
                  (m) => `
                  <div>
                    <span class="exp-metric__value">${escapeHtml(m.value)}</span>
                    <span class="exp-metric__label">${escapeHtml(m.label)}</span>
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      const highlightsHtml = (item.highlights || [])
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join('');

      const tagsHtml = (item.tags || [])
        .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
        .join('');

      return `
        <article class="exp-item ${isOpen ? 'is-open' : ''}">
          <span class="exp-node" aria-hidden="true"></span>
          <div class="glass-panel spotlight-card exp-card">
            <button
              type="button"
              class="exp-card__trigger"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              aria-controls="exp-panel-${escapeHtml(item.id)}"
            >
              <div>
                <div class="exp-card__meta">
                  <span class="exp-card__period">${escapeHtml(item.period)}</span>
                  <span>·</span>
                  <span>${escapeHtml(item.duration || '')}</span>
                  <span>·</span>
                  <span>${escapeHtml(item.type || '')}</span>
                </div>
                <h3 class="exp-card__role">${escapeHtml(item.role)}</h3>
                <p class="exp-card__org">${escapeHtml(item.organization)} · ${escapeHtml(item.location)}</p>
              </div>
              <span class="exp-card__chevron" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>
            <div class="exp-card__details" id="exp-panel-${escapeHtml(item.id)}">
              <div class="exp-card__details-inner">
                <p class="exp-summary">${escapeHtml(item.summary)}</p>
                ${metricsHtml}
                <ul class="clean-list">${highlightsHtml}</ul>
                <div class="tag-row">${tagsHtml}</div>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  const items = Array.from(listEl.querySelectorAll('.exp-item'));

  const syncToggleLabel = () => {
    if (!toggleAllBtn) return;
    const allOpen = items.every((el) => el.classList.contains('is-open'));
    toggleAllBtn.textContent = allOpen ? 'Collapse All' : 'Expand All';
  };

  items.forEach((el) => {
    const trigger = el.querySelector('.exp-card__trigger');
    trigger?.addEventListener('click', () => {
      const open = el.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(open));
      syncToggleLabel();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const shouldOpen = !items.every((el) => el.classList.contains('is-open'));
      items.forEach((el) => {
        el.classList.toggle('is-open', shouldOpen);
        el.querySelector('.exp-card__trigger')?.setAttribute('aria-expanded', String(shouldOpen));
      });
      syncToggleLabel();
    });
    syncToggleLabel();
  }
}

function renderEducation(education = []) {
  const gridEl = document.getElementById('educationGrid');
  if (!gridEl) return;

  gridEl.innerHTML = education
    .map(
      (edu) => `
      <article class="glass-panel spotlight-card edu-card">
        <div class="edu-card__top">
          <span class="edu-card__period">${escapeHtml(edu.period)}</span>
          <span class="edu-card__score">${escapeHtml(edu.score)}</span>
        </div>
        <div>
          <h3 class="edu-card__degree">${escapeHtml(edu.degree)}</h3>
          <p class="edu-card__field">${escapeHtml(edu.field)}</p>
          <p class="edu-card__institution">${escapeHtml(edu.institution)} · ${escapeHtml(edu.location)}</p>
        </div>
        <p class="edu-card__thesis">${escapeHtml(edu.thesis)}</p>
        <div>
          <span class="edu-card__label">Coursework</span>
          <div class="tag-row">
            ${(edu.coursework || []).map((c) => `<span class="tag">${escapeHtml(c)}</span>`).join('')}
          </div>
        </div>
        ${
          edu.honors && edu.honors.length
            ? `<div>
                <span class="edu-card__label">Honors &amp; Roles</span>
                <div class="tag-row">
                  ${edu.honors.map((h) => `<span class="tag tag--accent">${escapeHtml(h)}</span>`).join('')}
                </div>
              </div>`
            : ''
        }
      </article>`
    )
    .join('');
}

function renderProjects(projects = [], onOpenProject) {
  const filterEl = document.getElementById('projectFilters');
  const gridEl = document.getElementById('projectsGrid');
  if (!gridEl) return;

  const categories = ['All', ...new Set(projects.map((p) => p.category))];
  let active = 'All';

  const drawCards = () => {
    const visible =
      active === 'All' ? projects : projects.filter((p) => p.category === active);

    gridEl.innerHTML = visible
      .map(
        (proj) => `
        <button
          type="button"
          class="glass-panel spotlight-card project-card"
          data-project-id="${escapeHtml(proj.id)}"
        >
          <div class="project-card__head">
            <span class="project-card__code">${escapeHtml(proj.code || 'PROJECT')}</span>
            <span>${escapeHtml(proj.category)} · ${escapeHtml(proj.year)}</span>
          </div>
          <h3 class="project-card__title">${escapeHtml(proj.title)}</h3>
          <p class="project-card__summary">${escapeHtml(proj.summary)}</p>
          <div class="project-card__foot">
            <div class="tag-row">
              ${(proj.tech || []).slice(0, 3).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
            </div>
            <span class="project-card__cta">
              Inspect <span>→</span>
            </span>
          </div>
        </button>`
      )
      .join('');

    gridEl.querySelectorAll('[data-project-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const found = projects.find((p) => p.id === card.dataset.projectId);
        if (found) onOpenProject?.(found, card);
      });
    });
  };

  if (filterEl) {
    filterEl.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          role="tab"
          aria-selected="${cat === active ? 'true' : 'false'}"
          class="seg-btn ${cat === active ? 'is-active' : ''}"
          data-cat="${escapeHtml(cat)}"
        >${escapeHtml(cat)}</button>`
      )
      .join('');

    filterEl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        active = btn.dataset.cat;
        filterEl.querySelectorAll('.seg-btn').forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-selected', String(isCurrent));
        });
        drawCards();
      });
    });
  }

  drawCards();
}

function renderAchievements(achievements = []) {
  const filterEl = document.getElementById('achievementFilters');
  const ledgerEl = document.getElementById('achievementsLedger');
  if (!ledgerEl) return;

  const categories = ['All', ...new Set(achievements.map((a) => a.category))];
  let active = 'All';

  const drawRows = () => {
    const visible =
      active === 'All'
        ? achievements
        : achievements.filter((a) => a.category === active);

    ledgerEl.innerHTML = visible
      .map(
        (item) => `
        <div class="ledger-row">
          <span class="ledger-row__year">${escapeHtml(item.year)}</span>
          <span class="tag tag--accent ledger-row__cat">${escapeHtml(item.category)}</span>
          <div class="ledger-row__body">
            <h3 class="ledger-row__title">${escapeHtml(item.title)}</h3>
            <p class="ledger-row__detail">${escapeHtml(item.detail)}</p>
          </div>
          <span class="ledger-row__issuer">${escapeHtml(item.issuer)}</span>
        </div>`
      )
      .join('');
  };

  if (filterEl) {
    filterEl.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          role="tab"
          aria-selected="${cat === active ? 'true' : 'false'}"
          class="seg-btn ${cat === active ? 'is-active' : ''}"
          data-cat="${escapeHtml(cat)}"
        >${escapeHtml(cat)}</button>`
      )
      .join('');

    filterEl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        active = btn.dataset.cat;
        filterEl.querySelectorAll('.seg-btn').forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-selected', String(isCurrent));
        });
        drawRows();
      });
    });
  }

  drawRows();
}

function renderCapabilities(capabilities = []) {
  const tabsEl = document.getElementById('capabilityTabs');
  const panelEl = document.getElementById('capabilityPanel');
  if (!tabsEl || !panelEl || !capabilities.length) return;

  let activeIndex = 0;

  const drawPanel = () => {
    const group = capabilities[activeIndex];
    const itemsHtml = (group.items || [])
      .map((item) => {
        const width = LEVEL_WIDTH[item.level] ?? 65;
        const label = LEVEL_LABEL[item.level] ?? item.level;
        return `
          <div class="cap-item">
            <div class="cap-item__top">
              <span class="cap-item__name">${escapeHtml(item.name)}</span>
              <span class="cap-item__level">${escapeHtml(label)}</span>
            </div>
            <div class="cap-meter" aria-hidden="true">
              <div class="cap-meter__fill" style="width: ${width}%"></div>
            </div>
          </div>`;
      })
      .join('');

    panelEl.innerHTML = `
      <div class="cap-panel__head">
        <h3 class="cap-panel__title">${escapeHtml(group.domain)}</h3>
        <p class="cap-panel__desc">${escapeHtml(group.description)}</p>
      </div>
      <div class="cap-list">${itemsHtml}</div>
      <div class="cap-legend">
        <span>CORE · Daily mastery</span>
        <span>PROFICIENT · Production fluency</span>
        <span>EXPLORING · Active research</span>
      </div>
    `;
  };

  tabsEl.innerHTML = capabilities
    .map(
      (cap, idx) => `
      <button
        type="button"
        role="tab"
        aria-selected="${idx === activeIndex ? 'true' : 'false'}"
        class="cap-tab ${idx === activeIndex ? 'is-active' : ''}"
        data-cap-idx="${idx}"
      >
        <span>${escapeHtml(cap.domain)}</span>
        <span class="cap-tab__count">${String(cap.items?.length ?? 0).padStart(2, '0')}</span>
      </button>`
    )
    .join('');

  tabsEl.querySelectorAll('.cap-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeIndex = Number(tab.dataset.capIdx);
      tabsEl.querySelectorAll('.cap-tab').forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle('is-active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
      });
      drawPanel();
    });
  });

  drawPanel();
}

function renderHighlights(highlights = []) {
  const gridEl = document.getElementById('highlightsGrid');
  if (!gridEl) return;

  gridEl.innerHTML = highlights
    .map(
      (item) => `
      <article class="glass-panel spotlight-card highlight-card">
        <span class="highlight-card__tag">${escapeHtml(item.tag)}</span>
        <h3 class="highlight-card__title">${escapeHtml(item.title)}</h3>
        <p class="highlight-card__desc">${escapeHtml(item.description)}</p>
      </article>`
    )
    .join('');
}

function renderContactChannels(profile = {}) {
  const emailEl = document.getElementById('directEmail');
  const socialsEl = document.getElementById('socialLinks');

  if (emailEl && profile.email) {
    emailEl.textContent = profile.email;
  }

  if (socialsEl) {
    socialsEl.innerHTML = (profile.socials || [])
      .map((s) => {
        const href = safeUrl(s.url);
        const isExternal = href.startsWith('http');
        return `
          <a
            class="social-row"
            href="${escapeHtml(href)}"
            ${isExternal ? 'target="_blank" rel="noopener"' : ''}
          >
            <span class="social-row__label">${escapeHtml(s.label)}</span>
            <span class="social-row__handle">${escapeHtml(s.handle || '')} →</span>
          </a>`;
      })
      .join('');
  }
}
