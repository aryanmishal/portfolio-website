import { getScrollVelocity } from './spatialScroll.js';

/**
 * Ambient Interactive Architectural Starfield Canvas
 * Responds to scroll velocity with calm, futuristic micro-warp streaks and
 * multi-plane vertical parallax while staying locked at silky frame rates.
 */

export function initSpatialField() {
  const canvas = document.getElementById('spatialField');
  if (!canvas) return () => {};

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let rafId = null;
  let particleRgb = readParticleColor();

  const pointer = { x: null, y: null };
  const CONNECTION_DIST = 132;
  const CONNECTION_DIST_SQ = CONNECTION_DIST * CONNECTION_DIST;
  const POINTER_RADIUS = 180;
  const POINTER_RADIUS_SQ = POINTER_RADIUS * POINTER_RADIUS;

  function readParticleColor() {
    const val = getComputedStyle(document.documentElement)
      .getPropertyValue('--particle-rgb')
      .trim();
    return val || '148, 226, 245';
  }

  function resize() {
    // Low-contrast ambient field renders identically at dpr=1 with ~2.25x less GPU fillrate
    dpr = 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(34, Math.max(18, Math.round((width * height) / 42000)));
    particles = Array.from({ length: targetCount }, () => {
      const depth = Math.random() * 0.75 + 0.35; // Parallax depth multiplier
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18 * depth,
        vy: (Math.random() - 0.5) * 0.18 * depth,
        r: (Math.random() * 1.15 + 0.45) * depth,
        depth
      };
    });
  }

  function drawFrame() {
    const vel = reducedMotion ? 0 : getScrollVelocity();
    const absVel = Math.abs(vel);
    const isWarping = absVel > 2.2;
    const hasPointer = !isWarping && pointer.x !== null && pointer.y !== null;

    ctx.clearRect(0, 0, width, height);

    // Move & batch node dots
    ctx.beginPath();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!reducedMotion) {
        p.x += p.vx;
        // Subtle parallax shift opposing scroll direction
        p.y += p.vy - vel * 0.36 * p.depth;

        if (p.x < -16) p.x = width + 16;
        else if (p.x > width + 16) p.x = -16;

        if (p.y < -24) p.y = height + 24;
        else if (p.y > height + 24) p.y = -24;

        if (hasPointer) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < POINTER_RADIUS_SQ && distSq > 64) {
            const dist = Math.sqrt(distSq);
            const pull = ((POINTER_RADIUS - dist) / POINTER_RADIUS) * 0.007;
            p.x += dx * pull;
            p.y += dy * pull;
          }
        }
      }

      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fillStyle = `rgba(${particleRgb}, ${isWarping ? '0.48' : '0.36'})`;
    ctx.fill();

    // Futuristic calm warp micro-streaks proportional to scroll velocity
    if (isWarping) {
      const streakAlpha = Math.min(0.42, 0.14 + absVel * 0.008);
      ctx.lineWidth = 1.05;
      ctx.strokeStyle = `rgba(${particleRgb}, ${streakAlpha.toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const len = Math.max(-44, Math.min(44, vel * 0.72 * p.depth));
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + len);
      }
      ctx.stroke();
    }

    // Subtle inter-node vector constellation
    if (absVel < 16) {
      const lineAlpha = Math.max(0.025, 0.105 - absVel * 0.005);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = `rgba(${particleRgb}, ${lineAlpha.toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          if (dx * dx + dy * dy < CONNECTION_DIST_SQ) {
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
          }
        }
      }
      ctx.stroke();
    }

    // Pointer constellation lines when gliding calmly
    if (hasPointer) {
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = `rgba(${particleRgb}, 0.2)`;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        if (dx * dx + dy * dy < POINTER_RADIUS_SQ) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
        }
      }
      ctx.stroke();
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  function onPointerMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  }

  function onPointerLeave() {
    pointer.x = null;
    pointer.y = null;
  }

  function onVisibilityChange() {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !reducedMotion && !rafId) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  let resizeTimer = null;
  function onResize() {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  }

  const themeObserver = new MutationObserver(() => {
    particleRgb = readParticleColor();
    if (reducedMotion) drawFrame();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  resize();
  drawFrame();

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    if (resizeTimer) window.clearTimeout(resizeTimer);
    themeObserver.disconnect();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerleave', onPointerLeave);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
