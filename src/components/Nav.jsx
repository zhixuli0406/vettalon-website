import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useT, useLocale, usePage } from '../locale.js';
import { pagePath } from '../i18n.js';
import { VettalonMark } from './Marks.jsx';

// Switch language on the same page, preserving the in-page hash so the reader
// stays on the same section.
function otherLocaleHref(locale, page) {
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  return pagePath(locale === 'en' ? 'zh' : 'en', page) + hash;
}

export default function Nav() {
  const t = useT();
  const locale = useLocale();
  const page = usePage();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [theme, setTheme] = useState('light');
  const [locationSuffix, setLocationSuffix] = useState('');
  const toggleRef = useRef(null);

  useEffect(() => {
    const sync = () => setLocationSuffix(window.location.search + window.location.hash);
    const onScroll = () => setScrolled(window.scrollY > 8);
    sync();
    onScroll();

    const prefersDark = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentAttr = document.documentElement.getAttribute('data-theme');
    setTheme(currentAttr || (prefersDark ? 'dark' : 'light'));

    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    window.addEventListener('vettalon:filters', sync);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('vettalon:filters', sync);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Dual-state sticky header: obsidian over .hero-stage / .subpage-stage,
  // surgical white once scrolled into interior body content.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const stage = document.querySelector('[data-hero-stage]');
    if (!stage) {
      setOverHero(false);
      return undefined;
    }

    const checkPosition = () => {
      const rect = stage.getBoundingClientRect();
      setOverHero(rect.bottom > 64);
    };
    checkPosition();

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setOverHero(entry.isIntersecting);
        },
        { rootMargin: '-64px 0px 0px 0px', threshold: 0 },
      );
      observer.observe(stage);
      window.addEventListener('scroll', checkPosition, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener('scroll', checkPosition);
      };
    }

    window.addEventListener('scroll', checkPosition, { passive: true });
    return () => window.removeEventListener('scroll', checkPosition);
  }, [page]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const home = pagePath(locale);
  const en = locale === 'en';
  const close = () => setOpen(false);
  const preserveQuery = page.startsWith('evidence') || page === 'rules';
  const isOverObsidian = overHero || theme === 'dark';

  return (
    <header
      className={`nav v3-nav${open ? ' is-open' : ''}${scrolled ? ' is-scrolled' : ''}${isOverObsidian ? ' is-over-hero' : ''}`}
    >
      <div className="nav__in">
        <a className="nav__brand" href={home}>
          <VettalonMark size={28} />
          <span className="nav__word">Vettalon</span>
        </a>
        <div className="nav__mobile-actions">
          <button
            type="button"
            className="nav__theme-btn nav__theme-btn--mobile"
            onClick={toggleTheme}
            aria-label={theme === 'dark'
              ? (en ? 'Switch to hybrid light interior' : '切換為純白內頁模式')
              : (en ? 'Switch to full dark mode' : '切換為全黑閱讀模式')}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            <span className="sr-only">{t.nav.menu}</span>
          </button>
        </div>
        <nav id="site-menu" className="nav__links" aria-label={en ? 'Main' : '主選單'}>
          <a href={pagePath(locale, 'rules')} onClick={close} aria-current={page === 'rules' ? 'page' : undefined}>
            {en ? 'Rules' : '規則百科'}
          </a>
          <a href={pagePath(locale, 'evidence')} onClick={close} aria-current={page.startsWith('evidence') ? 'page' : undefined}>
            {en ? 'Evidence' : '證據牆'}
          </a>
          <a
            href={pagePath(locale, 'blog')}
            onClick={close}
            aria-current={page === 'blog' || page.startsWith('blog/') ? 'page' : undefined}
          >
            {en ? 'Blog' : '技術文章'}
          </a>
          <a href={home + '#review'} onClick={close}>
            {en ? 'Review' : '覆核流程'}
          </a>
          <a href={home + '#editions'} onClick={close}>
            {en ? 'Editions' : '版本授權'}
          </a>
          <a href={pagePath(locale, 'download')} onClick={close} aria-current={page === 'download' ? 'page' : undefined}>
            {en ? 'Download' : '下載'}
          </a>
          <button
            type="button"
            className="nav__theme-btn nav__theme-btn--desktop"
            onClick={toggleTheme}
            aria-label={theme === 'dark'
              ? (en ? 'Switch to hybrid light interior' : '切換為純白內頁模式')
              : (en ? 'Switch to full dark mode' : '切換為全黑閱讀模式')}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
          <a
            className="nav__lang"
            href={preserveQuery ? pagePath(en ? 'zh' : 'en', page) + locationSuffix : otherLocaleHref(locale, page)}
            hrefLang={en ? 'zh-Hant' : 'en'}
          >
            {en ? '中文' : 'EN'}
          </a>
          <a className="btn btn--primary btn--sm nav__cta" href={home + '#install'} onClick={close}>
            {en ? 'Install CLI' : '安裝 CLI'} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
