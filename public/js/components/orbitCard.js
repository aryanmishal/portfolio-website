import { escapeHtml, smoothScrollTo } from '../utils/dom.js';

const ORBIT_NODES = [
  { label: 'Career', href: '#career', angleDeg: -90 },
  { label: 'Education', href: '#education', angleDeg: -18 },
  { label: 'Work', href: '#projects', angleDeg: 54 },
  { label: 'Honors', href: '#achievements', angleDeg: 126 },
  { label: 'Skills', href: '#capabilities', angleDeg: 198 }
];

/**
 * Renders the interactive SVG Orbital Dossier Console in the hero.
 * Clicking or pressing Enter on any orbital node jumps straight to that chapter.
 */
export function renderOrbitConsole(dossier) {
  const stage = document.getElementById('orbitStage');
  const metricsEl = document.getElementById('consoleMetrics');
  if (!stage) return;

  const monogram = escapeHtml(dossier.profile?.monogram || 'AM');
  const cx = 160;
  const cy = 160;
  const orbitR = 112;
  const labelR = 136;

  const spokesAndNodes = ORBIT_NODES.map((node) => {
    const rad = (node.angleDeg * Math.PI) / 180;
    const x = cx + Math.cos(rad) * orbitR;
    const y = cy + Math.sin(rad) * orbitR;
    const lx = cx + Math.cos(rad) * labelR;
    const ly = cy + Math.sin(rad) * labelR;

    const anchor =
      Math.cos(rad) > 0.25 ? 'start' : Math.cos(rad) < -0.25 ? 'end' : 'middle';
    const dy = Math.sin(rad) > 0.5 ? 10 : Math.sin(rad) < -0.5 ? -4 : 3;

    return `
      <line class="orbit-spoke" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" />
      <g
        class="orbit-node"
        role="link"
        tabindex="0"
        data-orbit-target="${node.href}"
        aria-label="Jump to ${escapeHtml(node.label)}"
      >
        <circle class="orbit-node__hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="22" />
        <circle class="orbit-node__halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" />
        <circle class="orbit-node__dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" />
        <text
          class="orbit-node__label"
          x="${lx.toFixed(1)}"
          y="${(ly + dy).toFixed(1)}"
          text-anchor="${anchor}"
        >${escapeHtml(node.label)}</text>
      </g>
    `;
  }).join('');

  stage.innerHTML = `
    <svg class="orbit-svg" viewBox="0 0 320 320" role="img" aria-label="Interactive orbital map of dossier sections">
      <defs>
        <radialGradient id="orbitCoreGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(var(--accent-rgb), 0.22)" />
          <stop offset="100%" stop-color="rgba(var(--accent-rgb), 0)" />
        </radialGradient>
      </defs>

      <circle class="orbit-center-glow" cx="${cx}" cy="${cy}" r="66" />
      <circle class="orbit-ring" cx="${cx}" cy="${cy}" r="52" />
      <circle class="orbit-ring orbit-ring--counter" cx="${cx}" cy="${cy}" r="82" />
      <circle class="orbit-ring orbit-ring--dashed" cx="${cx}" cy="${cy}" r="${orbitR}" />

      ${spokesAndNodes}

      <circle cx="${cx}" cy="${cy}" r="38" fill="var(--bg-elevated)" stroke="var(--accent-border)" stroke-width="1" />
      <text class="orbit-monogram" x="${cx}" y="${cy + 6}" text-anchor="middle">${monogram}</text>
      <text class="orbit-sub" x="${cx}" y="${cy + 21}" text-anchor="middle">DOSSIER</text>
    </svg>
  `;

  stage.querySelectorAll('[data-orbit-target]').forEach((node) => {
    const activate = () => smoothScrollTo(node.dataset.orbitTarget);
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  if (metricsEl) {
    const counts = [
      { value: String(dossier.experience?.length ?? 0).padStart(2, '0'), label: 'Roles' },
      { value: String(dossier.education?.length ?? 0).padStart(2, '0'), label: 'Degrees' },
      { value: String(dossier.projects?.length ?? 0).padStart(2, '0'), label: 'Builds' },
      { value: String(dossier.achievements?.length ?? 0).padStart(2, '0'), label: 'Honors' }
    ];

    metricsEl.innerHTML = counts
      .map(
        (c) => `
        <div class="console-metric">
          <span class="console-metric__value">${escapeHtml(c.value)}</span>
          <span class="console-metric__label">${escapeHtml(c.label)}</span>
        </div>`
      )
      .join('');
  }
}
