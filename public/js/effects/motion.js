import { getScrollVelocity, initSpatialScroll } from './spatialScroll.js';

/**
 * Coordinates spatial scroll choreography and rAF-throttled pointer spotlight cards.
 */

export function initMotion() {
  initSpatialScroll();
  initSpotlightCards();
}

function initSpotlightCards() {
  let pendingEvent = null;
  let rafId = null;

  const flush = () => {
    rafId = null;
    if (!pendingEvent || Math.abs(getScrollVelocity()) > 1.5) {
      pendingEvent = null;
      return;
    }
    const card = pendingEvent.target.closest?.('.spotlight-card');
    if (card) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${pendingEvent.clientX - rect.left}px`);
      card.style.setProperty('--my', `${pendingEvent.clientY - rect.top}px`);
    }
    pendingEvent = null;
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      if (Math.abs(getScrollVelocity()) > 1.5) return;
      pendingEvent = event;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    },
    { passive: true }
  );
}
