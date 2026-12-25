import { useLocale } from '../locale.js';
import { legal, EFFECTIVE_DATE } from '../legal.js';
import { pagePath } from '../i18n.js';
import InlineCodeText from './InlineCodeText.jsx';

export default function LegalPage({ page }) {
  const locale = useLocale();
  const L = legal[locale] ?? legal.zh;
  const doc = L[page];
  return (
    <div className="legal-shell">
      <header className="subpage-stage v3-dot-grid" data-hero-stage="true" data-qa-hero="true">
        <div className="subpage-stage__in">
          <a className="legal__back" href={pagePath(locale)}>← {L.back}</a>
          <div className="legal__head">
            <h1 className="legal__title">{doc.title}</h1>
            <p className="legal__date">{L.effective}{locale === 'en' ? ': ' : '：'}{EFFECTIVE_DATE}</p>
          </div>
        </div>
      </header>
      <article className="legal">
        {doc.sections.map((s) => (
          <section className="legal__sect" key={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((para) => <p key={para}><InlineCodeText text={para} /></p>)}
            {s.link && <p><a className="link" href={pagePath(locale, s.link.page)}>{s.link.label}</a></p>}
          </section>
        ))}
      </article>
    </div>
  );
}
