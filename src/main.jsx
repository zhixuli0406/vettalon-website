import { StrictMode } from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import './styles/c1-tokens.css';
import './index.css';
import './prism/prism.css';
import './styles/optical-radar.css';
import App from './App.jsx';
import { parseRoute } from './route.js';

const LOCATION_CHANGE_EVENT = 'vettalon:locationchange';

function attachHistoryRouteSync(win, onRouteChange) {
  let active = true;
  let current = parseRoute(win.location.pathname);

  const notifyIfChanged = () => {
    if (!active) return;
    const next = parseRoute(win.location.pathname);
    if (next.locale === current.locale && next.page === current.page) {
      return;
    }
    current = next;
    onRouteChange(next);
  };

  const history = win.history;
  const originals = {};
  const wrappers = {};

  for (const method of ['pushState', 'replaceState']) {
    if (!history || typeof history[method] !== 'function') continue;
    const original = history[method];
    originals[method] = original;
    const wrapped = function (...args) {
      const result = original.apply(this, args);
      if (active) {
        win.dispatchEvent(new Event(LOCATION_CHANGE_EVENT));
      }
      return result;
    };
    wrappers[method] = wrapped;
    history[method] = wrapped;
  }

  win.addEventListener('popstate', notifyIfChanged);
  win.addEventListener(LOCATION_CHANGE_EVENT, notifyIfChanged);

  return () => {
    active = false;
    win.removeEventListener('popstate', notifyIfChanged);
    win.removeEventListener(LOCATION_CHANGE_EVENT, notifyIfChanged);
    for (const method of ['pushState', 'replaceState']) {
      if (history && wrappers[method] && history[method] === wrappers[method]) {
        history[method] = originals[method];
      }
    }
  };
}

function renderRouteElement({ locale, page }) {
  return (
    <StrictMode>
      <App locale={locale} page={page} />
    </StrictMode>
  );
}

const initialRoute = parseRoute(window.location.pathname);
const rootEl = document.getElementById('root');
const reactRoot = rootEl.hasChildNodes()
  ? hydrateRoot(rootEl, renderRouteElement(initialRoute))
  : (() => {
      const created = createRoot(rootEl);
      created.render(renderRouteElement(initialRoute));
      return created;
    })();

// Synchronize hydrated DOM with popstate, pushState, and replaceState transitions
// so <article data-blog-slug data-blog-lang> stays aligned with window.location.pathname.
const detachHistorySync = attachHistoryRouteSync(window, (nextRoute) => {
  reactRoot.render(renderRouteElement(nextRoute));
});

if (import.meta.hot) {
  import.meta.hot.dispose(detachHistorySync);
}
