import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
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
  const [locationSuffix, setLocationSuffix] = useState('');
  const toggleRef = useRef(null);

  useEffect(() => {
    const sync = () => setLocationSuffix(window.location.search + window.location.hash);
    const onScroll = () => setScrolled(window.scrollY > 8);
    sync();
    onScroll();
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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const home = pagePath(locale);
  const en = locale === 'en';
  const close = () => setOpen(false);
  const preserveQuery = page.startsWith('evidence') || page === 'rules';

  return (
    <header className={`nav${open ? ' is-open' : ''}${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__in">
        <a className="nav__brand" href={home}>
          <VettalonMark size={30} />
          <span className="nav__word">Vettalon</span>
        </a>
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
