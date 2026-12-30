/**
 * Unified GPU-Composited Spatial Scroll Engine (Optimized)
 *
 * Key architecture:
 * - Single frame-rate-independent rAF loop driving ALL scroll choreography from
 *   ONE damped virtual position (`smoothY`) so slow scrolling and fast flicks
 *   deliver the exact same composed, cinematic motion.
 * - Strictly TRANSLATION + OPACITY on page sections and overscroll stage (zero
 *   scale/scaleY on containers wrapping backdrop-filter cards = zero texture
 *   re-rasterization lag).
 * - Continuous sequential liquid-glass dock pill (`dockFloatIndex`) glides
 *   monotonically through EVERY tab even during rapid flicks — never skips.
 * - Pure translate3d elastic spring-damper boundary cushion at top & bottom.
 * - Zero wheel hijacking (passive listeners only).
 */

const state = {
  velocity: 0,
  smoothY: 0,
  overscroll: 0,
  overscrollVel: 0,
  scrollHeight: 0,
  viewportH: 0
};

let glideRaf = null;

export function getScrollVelocity() {
  return state.velocity + state.overscrollVel * 0.15;
}

/**
 * Custom ease-out-expo programmatic glide for anchors, dock, and palette.
 * Immediately yields if the user touches wheel, touch, or keyboard.
 */
export function glideToElement(selectorOrEl) {
  const el =
    typeof selectorOrEl === 'string'
      ? document.querySelector(selectorOrEl)
      : selectorOrEl;
  if (!el) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headerOffset = 88;
  const targetTop = Math.max(
    0,
    el.getBoundingClientRect().top + window.scrollY - (el.id === 'hero' ? 0 : headerOffset)
  );

  if (reducedMotion) {
    window.scrollTo(0, targetTop);
    return;
  }

  if (glideRaf) {
    window.cancelAnimationFrame(glideRaf);
    glideRaf = null;
  }

  const startY = window.scrollY;
  const distance = targetTop - startY;
  if (Math.abs(distance) < 2) return;

  const duration = Math.min(880, Math.max(480, Math.abs(distance) * 0.25));
  const startTime = performance.now();

  const cancel = () => {
    if (glideRaf) {
      window.cancelAnimationFrame(glideRaf);
      glideRaf = null;
    }
    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('keydown', cancel);
  };

  window.addEventListener('wheel', cancel, { passive: true, once: true });
  window.addEventListener('touchstart', cancel, { passive: true, once: true });
  window.addEventListener('keydown', cancel, { passive: true, once: true });

  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  const step = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + distance * easeOutExpo(progress));

    if (progress < 1) {
      glideRaf = window.requestAnimationFrame(step);
    } else {
      glideRaf = null;
      cleanup();
    }
  };

  glideRaf = window.requestAnimationFrame(step);
}

export function initSpatialScroll() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stage = document.getElementById('spatialStage');
  const edgeGlowTop = document.getElementById('edgeGlowTop');
  const edgeGlowBottom = document.getElementById('edgeGlowBottom');
  const header = document.querySelector('.hud-header');
  const hero = document.getElementById('hero');
  const heroIdentity = hero?.querySelector('.hero__identity');
  const heroConsole = hero?.querySelector('.hero__console');
  const grid = document.querySelector('.architectural-grid');
  const auraPrimary = document.querySelector('.ambient-aura--primary');
  const auraSecondary = document.querySelector('.ambient-aura--secondary');
  const timeline = document.getElementById('experienceTimeline');
  const railFill = document.getElementById('timelineRailFill');
  const sections = Array.from(document.querySelectorAll('.section'));

  const dock = document.getElementById('floatingDock');
  const dockLinks = Array.from(document.querySelectorAll('.dock-link'));
  const dockIndicator = document.getElementById('dockIndicator');

  let orbitSvgEl = document.querySelector('.orbit-svg');
  let sectionMetrics = [];
  let dockStops = []; // { id, anchorY, left, width }
  let heroHeight = 800;
  let timelineTop = 0;
  let timelineHeight = 1;

  // Dock continuous conveyor state
  let dockFloatIndex = 0;
  let dockOpacity = 0;
  let activeDockIdx = -1;

  // Elastic rubber-band boundary state
  const MAX_OVERSCROLL = 60;
  let overTarget = 0;
  let lastImpulseTime = 0;
  let lastTouchY = null;

  // Dirty-check tracking
  let lastHeaderScrolled = null;
  let lastRenderedSy = -999;
  let lastRenderedCurrentY = -999;
  let lastRenderedVel = -999;
  let lastRenderedOver = -999;
  let lastDockIdx = -999;
  let lastDockOp = -999;
  let lastTime = performance.now();

  function maxScroll() {
    return Math.max(0, state.scrollHeight - state.viewportH);
  }

  function applyBoundaryImpulse(deltaY) {
    if (reducedMotion || Math.abs(deltaY) < 0.5) return;

    const y = window.scrollY;
    const maxY = maxScroll();

    if (y <= 1 && deltaY < 0) {
      lastImpulseTime = performance.now();
      const resistance = 1 - Math.min(0.88, Math.abs(overTarget) / MAX_OVERSCROLL);
      overTarget = Math.min(MAX_OVERSCROLL, overTarget + Math.abs(deltaY) * 0.28 * resistance);
    } else if (y >= maxY - 1 && deltaY > 0) {
      lastImpulseTime = performance.now();
      const resistance = 1 - Math.min(0.88, Math.abs(overTarget) / MAX_OVERSCROLL);
      overTarget = Math.max(-MAX_OVERSCROLL, overTarget - deltaY * 0.28 * resistance);
    } else if (overTarget !== 0) {
      overTarget = 0;
    }
  }

  function catchMomentumAtBoundary(currentY, rawDelta) {
    if (reducedMotion) return;
    const maxY = maxScroll();
    const speed = Math.abs(state.velocity);
    if (speed < 4) return;

    if (currentY <= 0.5 && rawDelta < 0 && lastRenderedCurrentY > 0.5) {
      lastImpulseTime = performance.now();
      state.overscrollVel += Math.min(480, speed * 12);
    } else if (currentY >= maxY - 0.5 && rawDelta > 0 && lastRenderedCurrentY < maxY - 0.5) {
      lastImpulseTime = performance.now();
      state.overscrollVel -= Math.min(480, speed * 12);
    }
  }

  function onWheel(e) {
    if (document.body.style.overflow === 'hidden') return;
    const delta =
      e.deltaMode === 1
        ? e.deltaY * 16
        : e.deltaMode === 2
          ? e.deltaY * state.viewportH
          : e.deltaY;
    applyBoundaryImpulse(delta);
  }

  function onTouchStart(e) {
    if (e.touches.length === 1) lastTouchY = e.touches[0].clientY;
  }

  function onTouchMove(e) {
    if (lastTouchY === null || e.touches.length !== 1) return;
    if (document.body.style.overflow === 'hidden') return;
    const cy = e.touches[0].clientY;
    applyBoundaryImpulse(lastTouchY - cy);
    lastTouchY = cy;
  }

  function onTouchEnd() {
    lastTouchY = null;
    overTarget = 0;
  }

  function measure() {
    state.viewportH = window.innerHeight;
    state.scrollHeight = document.documentElement.scrollHeight;
    heroHeight = hero ? hero.offsetHeight : state.viewportH;
    orbitSvgEl = document.querySelector('.orbit-svg');

    sectionMetrics = sections.map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        el,
        id: el.id,
        top: rect.top + window.scrollY,
        height: rect.height
      };
    });

    // Measure dock pill geometry & monotonic scroll anchors
    const maxY = maxScroll();
    dockStops = dockLinks
      .map((link) => {
        const id = link.dataset.section;
        const metric = sectionMetrics.find((m) => m.id === id);
        if (!metric) return null;
        const trackRect = link.parentElement.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        // Clamp last stop nicely so hitting maxScroll always lands cleanly on index N-1
        const anchorY = Math.min(maxY, Math.max(0, metric.top - state.viewportH * 0.34));
        return {
          id,
          anchorY,
          left: linkRect.left - trackRect.left + link.parentElement.scrollLeft,
          width: linkRect.width
        };
      })
      .filter(Boolean);

    if (dockStops.length > 0) {
      dockStops[dockStops.length - 1].anchorY = Math.max(
        dockStops[dockStops.length - 1].anchorY,
        maxY - 40
      );
    }

    if (timeline) {
      const rect = timeline.getBoundingClientRect();
      timelineTop = rect.top + window.scrollY;
      timelineHeight = Math.max(rect.height, 1);
    }

    lastRenderedSy = -999;
    lastDockIdx = -999;
  }

  /**
   * Maps smoothY monotonically to a continuous float index [0 .. dockStops.length - 1].
   */
  function computeTargetDockIndex(y) {
    if (!dockStops.length) return -1;
    if (y < heroHeight * 0.4) return -1;
    if (y <= dockStops[0].anchorY) return 0;

    const lastIdx = dockStops.length - 1;
    if (y >= dockStops[lastIdx].anchorY) return lastIdx;

    for (let i = 0; i < lastIdx; i++) {
      const a = dockStops[i];
      const b = dockStops[i + 1];
      if (y >= a.anchorY && y <= b.anchorY) {
        const span = Math.max(1, b.anchorY - a.anchorY);
        return i + (y - a.anchorY) / span;
      }
    }
    return lastIdx;
  }

  function applyDockHighlight(floatIdx, opacityVal) {
    if (!dockIndicator || !dockStops.length) return;

    const clampedIdx = Math.max(0, Math.min(dockStops.length - 1, floatIdx));
    const low = Math.floor(clampedIdx);
    const high = Math.min(dockStops.length - 1, low + 1);
    const frac = clampedIdx - low;

    const a = dockStops[low];
    const b = dockStops[high];
    const left = a.left + (b.left - a.left) * frac;
    const width = a.width + (b.width - a.width) * frac;

    dockIndicator.style.opacity = opacityVal.toFixed(3);
    dockIndicator.style.width = `${width.toFixed(1)}px`;
    dockIndicator.style.transform = `translate3d(${left.toFixed(1)}px, 0, 0)`;

    const rounded = opacityVal > 0.25 ? Math.round(clampedIdx) : -1;
    if (rounded !== activeDockIdx) {
      activeDockIdx = rounded;
      dockLinks.forEach((link, idx) => {
        link.classList.toggle('is-active', idx === rounded);
      });
    }
  }

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measure()) : null;
  if (resizeObserver) {
    resizeObserver.observe(document.body);
  }

  state.smoothY = window.scrollY;
  measure();

  const initialDockIdx = computeTargetDockIndex(state.smoothY);
  if (initialDockIdx >= 0) {
    dockFloatIndex = initialDockIdx;
    dockOpacity = 1;
    applyDockHighlight(dockFloatIndex, dockOpacity);
  }

  if (reducedMotion) {
    sections.forEach((s) => {
      s.style.opacity = '1';
      s.style.transform = 'none';
    });
  }

  let rafId = null;
  let lastY = window.scrollY;

  function render(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const currentY = window.scrollY;
    const rawDelta = currentY - lastY;
    lastY = currentY;

    // Frame-rate-independent velocity smoothing
    const instantVel = Math.max(-85, Math.min(85, rawDelta / (dt * 60)));
    state.velocity += (instantVel - state.velocity) * (1 - Math.exp(-12 * dt));
    if (Math.abs(state.velocity) < 0.04) state.velocity = 0;

    // Unified damped virtual scroll position: makes slow AND fast scrolling share
    // the exact same poised, cinematic rhythm without skipping animation beats.
    const yBlend = 1 - Math.exp(-9.5 * dt);
    state.smoothY += (currentY - state.smoothY) * yBlend;
    if (Math.abs(currentY - state.smoothY) < 0.06) state.smoothY = currentY;

    // Boundary momentum catch + critically-damped elastic rebound
    catchMomentumAtBoundary(currentY, rawDelta);

    if (overTarget !== 0 && now - lastImpulseTime > 90) {
      overTarget *= Math.exp(-12 * dt);
      if (Math.abs(overTarget) < 0.3) overTarget = 0;
    }

    if (!reducedMotion) {
      const stiffness = 190;
      const damping = 27.6; // Critical damping: zero overshoot bounce
      const force =
        -stiffness * (state.overscroll - overTarget) - damping * state.overscrollVel;
      state.overscrollVel += force * dt;
      state.overscroll += state.overscrollVel * dt;

      if (state.overscroll > MAX_OVERSCROLL) {
        state.overscroll = MAX_OVERSCROLL;
        state.overscrollVel *= 0.2;
      } else if (state.overscroll < -MAX_OVERSCROLL) {
        state.overscroll = -MAX_OVERSCROLL;
        state.overscrollVel *= 0.2;
      }

      if (
        overTarget === 0 &&
        Math.abs(state.overscroll) < 0.05 &&
        Math.abs(state.overscrollVel) < 0.35
      ) {
        state.overscroll = 0;
        state.overscrollVel = 0;
      }
    }

    const sy = state.smoothY;
    const vh = state.viewportH;
    const over = state.overscroll;

    // Sequential continuous dock conveyor (always glides through every intermediate tab)
    const targetDockIdx = computeTargetDockIndex(sy);
    const targetDockOpacity = targetDockIdx >= 0 ? 1 : 0;
    if (targetDockIdx >= 0) {
      if (dockOpacity < 0.05) {
        dockFloatIndex = targetDockIdx;
      } else {
        // Gentle cap prevents teleporting across 5 tabs on instant flicks
        const dockBlend = 1 - Math.exp(-10 * dt);
        dockFloatIndex += (targetDockIdx - dockFloatIndex) * dockBlend;
        if (Math.abs(targetDockIdx - dockFloatIndex) < 0.002) {
          dockFloatIndex = targetDockIdx;
        }
      }
    }
    dockOpacity += (targetDockOpacity - dockOpacity) * (1 - Math.exp(-12 * dt));
    if (Math.abs(targetDockOpacity - dockOpacity) < 0.004) dockOpacity = targetDockOpacity;

    // Dirty-check: skip ALL DOM writes when everything is settled
    const sceneDirty =
      Math.abs(sy - lastRenderedSy) > 0.05 ||
      Math.abs(currentY - lastRenderedCurrentY) > 0.05 ||
      Math.abs(state.velocity - lastRenderedVel) > 0.05 ||
      Math.abs(over - lastRenderedOver) > 0.05;
    const dockDirty =
      Math.abs(dockFloatIndex - lastDockIdx) > 0.001 ||
      Math.abs(dockOpacity - lastDockOp) > 0.003;

    if (!sceneDirty && !dockDirty) {
      rafId = window.requestAnimationFrame(render);
      return;
    }

    if (dockDirty) {
      lastDockIdx = dockFloatIndex;
      lastDockOp = dockOpacity;
      applyDockHighlight(dockFloatIndex, dockOpacity);
    }

    if (!sceneDirty) {
      rafId = window.requestAnimationFrame(render);
      return;
    }

    lastRenderedSy = sy;
    lastRenderedCurrentY = currentY;
    lastRenderedVel = state.velocity;
    lastRenderedOver = over;

    // 1. Header frosted transition
    const scrolled = currentY > 18;
    if (header && scrolled !== lastHeaderScrolled) {
      lastHeaderScrolled = scrolled;
      header.classList.toggle('is-scrolled', scrolled);
    }

    if (!reducedMotion) {
      // 2. PURE translate3d elastic boundary cushion (NO scaleY -> ZERO backdrop re-blur lag!)
      if (stage) {
        if (Math.abs(over) > 0.05) {
          stage.style.transform = `translate3d(0, ${over.toFixed(2)}px, 0)`;
        } else if (stage.style.transform) {
          stage.style.transform = '';
        }
      }

      if (edgeGlowTop) {
        const topRatio = over > 0 ? Math.min(1, over / (MAX_OVERSCROLL * 0.78)) : 0;
        edgeGlowTop.style.opacity = topRatio.toFixed(3);
      }

      if (edgeGlowBottom) {
        const botRatio = over < 0 ? Math.min(1, Math.abs(over) / (MAX_OVERSCROLL * 0.78)) : 0;
        edgeGlowBottom.style.opacity = botRatio.toFixed(3);
      }

      // 3. Pure translate3d multi-plane parallax (zero scale re-rasterization)
      if (grid) {
        const gridOffset = (-(sy * 0.08) + over * 0.22) % 72;
        grid.style.transform = `translate3d(0, ${gridOffset.toFixed(2)}px, 0)`;
      }

      if (auraPrimary) {
        const pY = Math.min(180, sy * 0.06) + over * 0.3;
        auraPrimary.style.transform = `translate3d(${(-pY * 0.28).toFixed(1)}px, ${pY.toFixed(1)}px, 0)`;
      }

      if (auraSecondary) {
        const sY = Math.max(-220, -(sy * 0.045)) + over * 0.24;
        auraSecondary.style.transform = `translate3d(${(sy * 0.015).toFixed(1)}px, ${sY.toFixed(1)}px, 0)`;
      }

      // 4. Hero depth departure driven by unified `smoothY`
      if (hero && sy <= heroHeight * 1.2) {
        const heroProg = Math.max(0, Math.min(1, sy / heroHeight));

        if (heroIdentity) {
          const shiftY = heroProg * 52;
          const opacity = Math.max(0, 1 - heroProg * 1.25);
          heroIdentity.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
          heroIdentity.style.opacity = opacity.toFixed(3);
        }

        if (heroConsole) {
          const shiftY = heroProg * 28;
          const opacity = Math.max(0, 1 - heroProg * 1.15);
          heroConsole.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
          heroConsole.style.opacity = opacity.toFixed(3);
        }

        if (!orbitSvgEl) orbitSvgEl = document.querySelector('.orbit-svg');
        if (orbitSvgEl) {
          const rot = heroProg * 24 - over * 0.08;
          orbitSvgEl.style.transform = `rotate(${rot.toFixed(2)}deg)`;
        }
      }

      // 5. Continuous focus-plane depth driven by unified `smoothY` (translation + opacity ONLY)
      for (let i = 0; i < sectionMetrics.length; i++) {
        const m = sectionMetrics[i];

        const enterStart = m.top - vh * 0.96;
        const enterEnd = m.top - vh * 0.36;
        const enterProg = Math.max(
          0,
          Math.min(1, (sy - enterStart) / Math.max(1, enterEnd - enterStart))
        );
        const smoothEnter = 1 - Math.pow(1 - enterProg, 3);

        const exitStart = m.top + m.height - vh * 0.12;
        const exitEnd = m.top + m.height + vh * 0.44;
        const exitProg = Math.max(
          0,
          Math.min(1, (sy - exitStart) / Math.max(1, exitEnd - exitStart))
        );

        const ty = (1 - smoothEnter) * 40 - exitProg * 18;
        const opacity = Math.min(1, 0.2 + smoothEnter * 0.8) * (1 - exitProg * 0.3);

        m.el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        m.el.style.opacity = opacity.toFixed(3);
      }
    }

    // 6. Kinetic timeline rail fill driven by unified `smoothY`
    if (timeline && railFill) {
      const anchor = sy + vh * 0.65;
      const ratio = (anchor - timelineTop) / timelineHeight;
      const clamped = Math.max(0, Math.min(1, ratio));
      railFill.style.transform = `scaleY(${clamped.toFixed(3)})`;
    }

    // 7. Subtle velocity lift on floating dock
    if (dock && !reducedMotion) {
      const speed = Math.min(1, Math.abs(state.velocity) / 48);
      const lift = speed * 2.5 + (over < 0 ? Math.abs(over) * 0.1 : -over * 0.05);
      dock.style.transform = `translate3d(-50%, ${(-lift).toFixed(1)}px, 0)`;
    }

    rafId = window.requestAnimationFrame(render);
  }

  function onResize() {
    measure();
  }

  function onVisibilityChange() {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    }
  }

  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  rafId = window.requestAnimationFrame(render);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    if (glideRaf) window.cancelAnimationFrame(glideRaf);
    resizeObserver?.disconnect();
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
