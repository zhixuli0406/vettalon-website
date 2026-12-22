import { useT, useLocale } from '../locale.js';
import { pagePath } from '../i18n.js';
import ecosystem from '../data/ecosystem.json';
import { VettalonMark, CompanyMark } from './Marks.jsx';

const COMPANY_URL = ecosystem.legalEntity.companyUrl;

export default function SiteFooter() {
  const { footer } = useT();
  const locale = useLocale();
  const year = new Date().getFullYear();
  const endorsement = (locale === 'en' ? ecosystem.footerEndorsement.en : ecosystem.footerEndorsement.zh)
    .replace('{year}', String(year));
  const subsiteLine = locale === 'en' ? ecosystem.footerEndorsement.subsiteEn : ecosystem.footerEndorsement.subsiteZh;

  return (
    <footer className="footer">
      <div className="footer__in">
        <div className="footer__top">
          <div className="footer__brand">
            <a className="footer__word" href={pagePath(locale)}>
              <VettalonMark size={32} />
              <span>Vettalon</span>
            </a>
            <p>{footer.tagline}</p>
            <p className="footer__subsite">{subsiteLine}</p>
          </div>
          <div className="footer__groups">
            {footer.groups.map((g) => (
              <div className={`footer__grp${g.links.every((l) => l.href.startsWith('mailto:')) ? ' footer__grp--wide' : ''}`} key={g.title}>
                <h2>{g.title}</h2>
                {g.links.map((l) => {
                  const external = l.href.startsWith('http');
                  return (
                    <a key={l.t} href={l.href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
                      {l.t}
                    </a>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="footer__legal">
          <a className="footer__co" href={COMPANY_URL} target="_blank" rel="noopener noreferrer">
            <CompanyMark size={32} />
            <span>{footer.company}</span>
          </a>
          <span className="footer__copy">{endorsement}</span>
        </div>
      </div>
    </footer>
  );
}
