export function createRouter({ navSelector, panelPrefix = 'view-', defaultView, onNavigate = () => {} }) {
  const links = [...document.querySelectorAll(navSelector)];
  const views = new Set(links.map(link => link.dataset.view).filter(Boolean));
  if (!views.size) return { navigate() {} };

  function navigate(requestedView, { announce = true, updateHash = false } = {}) {
    const view = views.has(requestedView) ? requestedView : (views.has(defaultView) ? defaultView : links[0].dataset.view);
    document.querySelectorAll(`[id^="${panelPrefix}"]`).forEach(panel => {
      const active = panel.id === `${panelPrefix}${view}`;
      panel.hidden = !active;
      panel.setAttribute('aria-hidden', String(!active));
    });
    links.forEach(link => {
      const active = link.dataset.view === view;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const activeLink = links.find(link => link.dataset.view === view);
    if (updateHash && location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
    onNavigate(view, activeLink?.textContent.trim() || view, announce);
  }

  links.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    navigate(link.dataset.view, { updateHash: true });
  }));
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1), { announce: false }));
  const initialView = location.hash ? location.hash.slice(1) : defaultView;
  navigate(initialView, { announce: false, updateHash: false });
  return { navigate };
}
