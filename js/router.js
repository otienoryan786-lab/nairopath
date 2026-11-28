/**
 * NAIROPATH CLIENT-SIDE VIEW ROUTER
 * Manages switching active sections, nav states, and screen-reader announcements.
 */

export function createRouter({ navSelector, panelPrefix = 'view-', defaultView, onNavigate }) {
  const links = Array.from(document.querySelectorAll(navSelector));

  function navigateTo(viewName, { announce = true } = {}) {
    const targetPanel = document.getElementById(`${panelPrefix}${viewName}`);
    if (!targetPanel) return false;

    // Hide all view panels and show the selected one
    document.querySelectorAll(`[id^="${panelPrefix}"]`).forEach((panel) => {
      panel.hidden = true;
    });
    targetPanel.hidden = false;

    // Update active navigation link and ARIA current state
    let activeLabel = viewName;
    links.forEach((link) => {
      const isMatch = link.getAttribute('data-view') === viewName;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
        activeLabel = link.textContent.trim();
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Sync URL hash without adding noisy history entries for every click
    if (window.location.hash !== `#${viewName}`) {
      history.replaceState(null, '', `#${viewName}`);
    }

    if (typeof onNavigate === 'function') {
      onNavigate(viewName, activeLabel, announce);
    }

    return true;
  }

  function init() {
    links.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const viewName = link.getAttribute('data-view');
        if (viewName) {
          navigateTo(viewName, { announce: true });
        }
      });
    });

    // Support browser back/forward hash changes
    window.addEventListener('hashchange', () => {
      const hashView = window.location.hash.replace(/^#/, '');
      if (hashView) {
        navigateTo(hashView, { announce: true });
      }
    });

    // Load initial view from URL hash or fallback to defaultView
    const initialHash = window.location.hash.replace(/^#/, '');
    const validInitial =
      initialHash && document.getElementById(`${panelPrefix}${initialHash}`)
        ? initialHash
        : defaultView;

    if (validInitial) {
      navigateTo(validInitial, { announce: false });
    }
  }

  return { init, navigateTo };
}