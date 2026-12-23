import { ArrowUpRight } from 'lucide-react';
import { useT, useLocale } from '../locale.js';
import { CONTACT } from '../i18n.js';
import { trackEvent } from '../analytics.js';
import SectionHead from './SectionHead.jsx';

export default function Contact() {
  const { contact } = useT();
  const locale = useLocale();
  return (
    <section className="sect" id="contact">
      <SectionHead tag={contact.tag} lead={contact.lead} />
      <div className="contact rv">
        {contact.options.map((o) => (
          <div className="contact__item" key={o.t}>
            <h3>{o.t}</h3>
            <p>{o.d}</p>
            <a
              className="link"
              href={o.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={
                o.href === CONTACT
                  ? () => trackEvent('cta_enterprise_contact', { source: 'contact', locale })
                  : undefined
              }
            >
              {o.cta} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
