import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLocale, usePage, useT } from '../locale.js';
import { pagePath } from '../i18n.js';

const destinations = [
  ['', '', '首頁', 'Home'],
  ['rules', '', '規則百科', 'Rules'],
  ['evidence', '', '證據牆', 'Evidence'],
  ['blog', '', '技術文章', 'Blog'],
  ['', '#review', '覆核流程', 'Review'],
  ['', '#editions', '版本授權', 'Editions'],
  ['download', '', '下載', 'Download'],
];

function useLocation() {
  const [location, setLocation] = useState({ search: '', hash: '' });

  useEffect(() => {
    const sync = () => setLocation({ search: window.location.search, hash: window.location.hash });
    const events = ['popstate', 'hashchange', 'vettalon:filters'];
    sync();
    for (const name of events) window.addEventListener(name, sync);
    return () => {
      for (const name of events) window.removeEventListener(name, sync);
    };
  }, []);

  return location;
}

export function InstrumentRuler() {
  const locale = useLocale();
  const page = usePage();
  const t = useT();
  const en = locale === 'en';
  const location = useLocation();
  const preserveQuery = page.startsWith('evidence') || page === 'rules';

  return (
    <header className="instrument-ruler mono" data-nav-archetype="instrument-ruler">
      <a className="instrument-ruler__brand" href={pagePath(locale)}>VETTALON</a>
      <span aria-hidden="true">//</span>
      <span className="nav__stamp mono">
        <span>CLI v0.17.0</span><span> · ACT v1.3.0</span><span> · {t.nav.offlineMode}</span>
      </span>
      <a
        className="instrument-ruler__locale"
        href={pagePath(en ? 'zh' : 'en', page) + (preserveQuery ? location.search : '') + location.hash}
        hrefLang={en ? 'zh-Hant' : 'en'}
        lang={en ? 'zh-Hant' : 'en'}
        aria-label={en ? '繁體中文' : 'English'}
      >
        {en ? '中文' : 'EN'} ↗
      </a>
    </header>
  );
}

export default function Nav({ dockRef }) {
  const locale = useLocale();
  const page = usePage();
  const en = locale === 'en';
  const [theme, setTheme] = useState('');
  const { hash } = useLocation();

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => setTheme(document.documentElement.dataset.theme || (preference.matches ? 'dark' : 'light'));
    syncTheme();
    preference.addEventListener('change', syncTheme);
    return () => preference.removeEventListener('change', syncTheme);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
  };
  const themeLabel = theme === 'dark'
    ? (en ? 'Switch to light interior' : '切換為淺色內頁')
    : (en ? 'Switch to dark interior' : '切換為深色內頁');
  const activeAnchor = hash === '#review' || hash === '#editions' ? hash : '';

  return (
    <nav ref={dockRef} className="instrument-dock mono" data-nav-dock="true" aria-label={en ? 'Main' : '主選單'}>
      {destinations.map(([route, anchor, zh, english]) => {
        const current = route ? page === route || page.startsWith(route + '/') : !page && activeAnchor === anchor;
        return (
          <a
            key={route + anchor}
            href={pagePath(locale, route) + anchor}
            aria-current={current ? (anchor ? 'location' : 'page') : undefined}
          >
            {en ? english : zh}
          </a>
        );
      })}
      <button type="button" aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
        {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
      </button>
    </nav>
  );
}
